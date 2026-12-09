import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from './db.js';

const SESSION_COOKIE_NAME = 'ldm_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const RATE_LIMIT_MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MINUTES = 15;

export function constantTimeCompare(input: string, secret: string): boolean {
  const inputHash = crypto.createHash('sha256').update(input, 'utf8').digest();
  const secretHash = crypto.createHash('sha256').update(secret, 'utf8').digest();
  return crypto.timingSafeEqual(inputHash, secretHash) && input.length === secret.length;
}

interface SessionPayload {
  role: 'admin';
  iat: number;
  exp: number;
  nonce: string;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET_NOT_CONFIGURED');
  }
  return secret;
}

export function createSignedSessionToken(): string {
  const secret = getSessionSecret();
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    role: 'admin',
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(16).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifySignedSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  let secret: string;
  try {
    secret = getSessionSecret();
  } catch {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  const sigBufA = Buffer.from(providedSig, 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (parsed.role !== 'admin' || typeof parsed.exp !== 'number' || parsed.exp < now) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) return acc;
    const key = pair.slice(0, idx).trim();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    acc[key] = val;
    return acc;
  }, {});
}

export function setAdminSessionCookie(res: VercelResponse, token: string): void {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearAdminSessionCookie(res: VercelResponse): void {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
  ];
  if (isProd) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function requireAdminSession(req: VercelRequest, res: VercelResponse): boolean {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  const session = verifySignedSessionToken(token);
  if (!session) {
    res.status(401).json({ ok: false, error: 'Unauthorized admin session' });
    return false;
  }
  return true;
}

export function getClientIp(req: VercelRequest): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

// Memory fallback if DB is unreachable, plus Postgres table rate limiting when DB is configured
const inMemoryRateMap = new Map<string, { count: number; resetAt: number }>();

export async function checkLoginRateLimit(ip: string): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  const nowMs = Date.now();

  try {
    const sql = getDb();
    const rows = await sql`
      SELECT attempts, window_started_at, blocked_until
      FROM admin_login_attempts
      WHERE ip_key = ${ip}
    `;

    if (rows.length > 0) {
      const rec = rows[0] as {
        attempts: number;
        window_started_at: string;
        blocked_until: string | null;
      };
      if (rec.blocked_until) {
        const blockedUntilMs = new Date(rec.blocked_until).getTime();
        if (blockedUntilMs > nowMs) {
          return {
            allowed: false,
            retryAfterSec: Math.ceil((blockedUntilMs - nowMs) / 1000),
          };
        }
      }
    }
    return { allowed: true };
  } catch {
    const existing = inMemoryRateMap.get(ip);
    if (existing && existing.resetAt > nowMs && existing.count >= RATE_LIMIT_MAX_ATTEMPTS) {
      return {
        allowed: false,
        retryAfterSec: Math.ceil((existing.resetAt - nowMs) / 1000),
      };
    }
    return { allowed: true };
  }
}

export async function recordLoginFailure(ip: string): Promise<void> {
  const nowMs = Date.now();
  const windowMs = RATE_LIMIT_WINDOW_MINUTES * 60 * 1000;

  const existing = inMemoryRateMap.get(ip);
  if (!existing || existing.resetAt <= nowMs) {
    inMemoryRateMap.set(ip, { count: 1, resetAt: nowMs + windowMs });
  } else {
    existing.count += 1;
  }

  try {
    const sql = getDb();
    await sql`
      INSERT INTO admin_login_attempts (ip_key, attempts, window_started_at, blocked_until)
      VALUES (${ip}, 1, now(), NULL)
      ON CONFLICT (ip_key) DO UPDATE SET
        attempts = CASE
          WHEN admin_login_attempts.window_started_at < now() - interval '15 minutes' THEN 1
          ELSE admin_login_attempts.attempts + 1
        END,
        window_started_at = CASE
          WHEN admin_login_attempts.window_started_at < now() - interval '15 minutes' THEN now()
          ELSE admin_login_attempts.window_started_at
        END,
        blocked_until = CASE
          WHEN (
            CASE
              WHEN admin_login_attempts.window_started_at < now() - interval '15 minutes' THEN 1
              ELSE admin_login_attempts.attempts + 1
            END
          ) >= ${RATE_LIMIT_MAX_ATTEMPTS} THEN now() + interval '15 minutes'
          ELSE NULL
        END
    `;
  } catch {
    // fallback handled by inMemoryRateMap
  }
}

export async function clearLoginFailures(ip: string): Promise<void> {
  inMemoryRateMap.delete(ip);
  try {
    const sql = getDb();
    await sql`DELETE FROM admin_login_attempts WHERE ip_key = ${ip}`;
  } catch {
    // ignore
  }
}

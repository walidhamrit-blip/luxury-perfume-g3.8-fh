import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendError, applySecurityHeaders } from '../_lib/db.js';
import {
  constantTimeCompare,
  createSignedSessionToken,
  setAdminSessionCookie,
  getClientIp,
  checkLoginRateLimit,
  recordLoginFailure,
  clearLoginFailures,
} from '../_lib/auth.js';
import { LoginSchema } from '../_lib/schemas.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendError(res, 405, 'Method Not Allowed');
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET;
  if (!adminPassword || !sessionSecret || sessionSecret.length < 32) {
    return sendError(res, 503, 'Admin authentication is not configured on the server');
  }

  const ip = getClientIp(req);
  const rate = await checkLoginRateLimit(ip);
  if (!rate.allowed) {
    if (rate.retryAfterSec) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
    }
    return sendError(res, 429, 'Too many login attempts. Please wait 15 minutes before retrying.');
  }

  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, 'Invalid login payload');
  }

  const valid = constantTimeCompare(parsed.data.password, adminPassword);
  if (!valid) {
    await recordLoginFailure(ip);
    return sendError(res, 401, 'Invalid credentials');
  }

  await clearLoginFailures(ip);
  const token = createSignedSessionToken();
  setAdminSessionCookie(res, token);

  return res.status(200).json({ ok: true, authenticated: true });
}

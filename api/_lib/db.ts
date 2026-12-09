import { neon, NeonQueryFunction } from '@neondatabase/serverless';
import type { VercelResponse } from '@vercel/node';

let cachedSql: NeonQueryFunction<false, false> | null = null;

export function getDb(): NeonQueryFunction<false, false> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL_NOT_CONFIGURED');
  }
  if (!cachedSql) {
    cachedSql = neon(databaseUrl);
  }
  return cachedSql;
}

export function sendError(
  res: VercelResponse,
  status: number,
  message: string,
  details?: unknown
): void {
  res.status(status).json({
    ok: false,
    error: message,
    ...(details !== undefined ? { details } : {}),
  });
}

export function applySecurityHeaders(res: VercelResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

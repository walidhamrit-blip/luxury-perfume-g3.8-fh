import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendError, applySecurityHeaders } from '../_lib/db.js';
import { parseCookies, verifySignedSessionToken } from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendError(res, 405, 'Method Not Allowed');
  }

  const cookies = parseCookies(req.headers.cookie);
  const session = verifySignedSessionToken(cookies['ldm_admin_session']);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    authenticated: Boolean(session),
  });
}

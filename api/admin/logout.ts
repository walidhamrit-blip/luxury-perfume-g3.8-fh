import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendError, applySecurityHeaders } from '../_lib/db.js';
import { clearAdminSessionCookie } from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendError(res, 405, 'Method Not Allowed');
  }

  clearAdminSessionCookie(res);
  return res.status(200).json({ ok: true, authenticated: false });
}

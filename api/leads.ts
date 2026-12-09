import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, sendError, applySecurityHeaders } from './_lib/db.js';
import { ConciergeLeadSchema } from './_lib/schemas.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendError(res, 405, 'Method Not Allowed');
  }

  const parsed = ConciergeLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, 'Invalid VIP concierge request', parsed.error.flatten());
  }

  const { fullName, email, phone, preferredSalon, consultationType, message } = parsed.data;

  try {
    const sql = getDb();
    const inserted = await sql`
      INSERT INTO concierge_leads (
        full_name, email, phone, preferred_salon, consultation_type, message
      ) VALUES (
        ${fullName}, ${email}, ${phone || null}, ${preferredSalon}, ${consultationType}, ${message || null}
      )
      RETURNING id, created_at
    `;

    return res.status(201).json({
      ok: true,
      lead: inserted[0],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to save lead';
    if (msg === 'DATABASE_URL_NOT_CONFIGURED') {
      return sendError(res, 503, 'Database not configured');
    }
    return sendError(res, 500, 'Failed to submit concierge request');
  }
}

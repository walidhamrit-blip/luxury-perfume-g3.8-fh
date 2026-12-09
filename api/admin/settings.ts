import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, sendError, applySecurityHeaders } from '../_lib/db.js';
import { requireAdminSession } from '../_lib/auth.js';
import { AdminUpdateSettingsSchema } from '../_lib/schemas.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (!requireAdminSession(req, res)) return;

  if (req.method !== 'PATCH') {
    res.setHeader('Allow', 'PATCH');
    return sendError(res, 405, 'Method Not Allowed');
  }

  const parsed = AdminUpdateSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, 'Invalid settings payload', parsed.error.flatten());
  }

  const d = parsed.data;

  try {
    const sql = getDb();
    await sql`
      INSERT INTO store_settings (id, brand_latin_name)
      VALUES (1, 'LA DOLCE MAISON')
      ON CONFLICT (id) DO NOTHING
    `;

    const updated = await sql`
      UPDATE store_settings
      SET
        brand_latin_name = 'LA DOLCE MAISON',
        whatsapp_number = COALESCE(${d.whatsappNumber ?? null}, whatsapp_number),
        default_currency = COALESCE(${d.defaultCurrency ?? null}, default_currency),
        exchange_rates = COALESCE(${d.rates ? JSON.stringify(d.rates) : null}::jsonb, exchange_rates),
        whatsapp_greeting_en = COALESCE(${d.whatsappGreetingEn ?? null}, whatsapp_greeting_en),
        whatsapp_greeting_ar = COALESCE(${d.whatsappGreetingAr ?? null}, whatsapp_greeting_ar),
        updated_at = now()
      WHERE id = 1
      RETURNING
        brand_latin_name, whatsapp_number, base_currency, default_currency,
        exchange_rates, whatsapp_greeting_en, whatsapp_greeting_ar
    `;

    return res.status(200).json({ ok: true, settings: updated[0] });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Admin settings error';
    if (msg === 'DATABASE_URL_NOT_CONFIGURED') {
      return sendError(res, 503, 'Database not configured');
    }
    return sendError(res, 500, 'Failed to update store settings');
  }
}

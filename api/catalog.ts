import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, sendError, applySecurityHeaders } from './_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendError(res, 405, 'Method Not Allowed');
  }

  try {
    const sql = getDb();

    const [categories, products, settingsRows] = await Promise.all([
      sql`SELECT id, name_en, name_ar, sort_order FROM categories ORDER BY sort_order ASC`,
      sql`
        SELECT
          id, product_kind, category_id, name_en, name_ar, subtitle_en, subtitle_ar,
          price::float8 AS price, stock, is_featured, volume_en, volume_ar,
          notes_en, notes_ar, description_en, description_ar, badge_en, badge_ar,
          image_url, metadata, sort_order
        FROM products
        ORDER BY sort_order ASC, created_at DESC
      `,
      sql`
        SELECT
          brand_latin_name, whatsapp_number, base_currency, default_currency,
          exchange_rates, whatsapp_greeting_en, whatsapp_greeting_ar
        FROM store_settings
        WHERE id = 1
      `,
    ]);

    const settingsRow = settingsRows[0] as
      | {
          brand_latin_name: string;
          whatsapp_number: string;
          base_currency: string;
          default_currency: string;
          exchange_rates: Record<string, number>;
          whatsapp_greeting_en: string;
          whatsapp_greeting_ar: string;
        }
      | undefined;

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({
      ok: true,
      categories,
      products,
      settings: settingsRow
        ? {
            brandLatinName: 'LA DOLCE MAISON',
            whatsappNumber: settingsRow.whatsapp_number || '',
            baseCurrency: settingsRow.base_currency || 'EUR',
            defaultCurrency: settingsRow.default_currency || 'EUR',
            rates: settingsRow.exchange_rates,
            whatsappGreetingEn: settingsRow.whatsapp_greeting_en,
            whatsappGreetingAr: settingsRow.whatsapp_greeting_ar,
          }
        : null,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Database unavailable';
    if (msg === 'DATABASE_URL_NOT_CONFIGURED') {
      return sendError(res, 503, 'Database not configured');
    }
    return sendError(res, 500, 'Failed to load catalog');
  }
}

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, sendError, applySecurityHeaders } from '../_lib/db.js';
import { requireAdminSession } from '../_lib/auth.js';
import { AdminUpsertProductSchema } from '../_lib/schemas.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (!requireAdminSession(req, res)) return;

  try {
    const sql = getDb();

    if (req.method === 'POST' || req.method === 'PATCH') {
      const parsed = AdminUpsertProductSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendError(res, 400, 'Invalid product payload', parsed.error.flatten());
      }

      const d = parsed.data;
      const productId = d.id || `prod-${Date.now()}`;
      const metadataJson = JSON.stringify(d.metadata || {});

      const rows = await sql`
        INSERT INTO products (
          id, product_kind, category_id, name_en, name_ar, subtitle_en, subtitle_ar,
          price, stock, is_featured, volume_en, volume_ar, notes_en, notes_ar,
          description_en, description_ar, badge_en, badge_ar, image_url, metadata, updated_at
        ) VALUES (
          ${productId}, ${d.productKind}, ${d.categoryId}, ${d.nameEn}, ${d.nameAr},
          ${d.subtitleEn || ''}, ${d.subtitleAr || ''},
          ${d.price}, ${d.stock}, ${d.isFeatured},
          ${d.volumeEn}, ${d.volumeAr}, ${d.notesEn || ''}, ${d.notesAr || ''},
          ${d.descriptionEn}, ${d.descriptionAr}, ${d.badgeEn || ''}, ${d.badgeAr || ''},
          ${d.imageUrl ?? null}, ${metadataJson}::jsonb, now()
        )
        ON CONFLICT (id) DO UPDATE SET
          category_id = EXCLUDED.category_id,
          name_en = EXCLUDED.name_en,
          name_ar = EXCLUDED.name_ar,
          subtitle_en = EXCLUDED.subtitle_en,
          subtitle_ar = EXCLUDED.subtitle_ar,
          price = EXCLUDED.price,
          stock = EXCLUDED.stock,
          is_featured = EXCLUDED.is_featured,
          volume_en = EXCLUDED.volume_en,
          volume_ar = EXCLUDED.volume_ar,
          notes_en = EXCLUDED.notes_en,
          notes_ar = EXCLUDED.notes_ar,
          description_en = EXCLUDED.description_en,
          description_ar = EXCLUDED.description_ar,
          badge_en = EXCLUDED.badge_en,
          badge_ar = EXCLUDED.badge_ar,
          image_url = COALESCE(EXCLUDED.image_url, products.image_url),
          metadata = CASE
            WHEN EXCLUDED.metadata = '{}'::jsonb THEN products.metadata
            ELSE EXCLUDED.metadata
          END,
          updated_at = now()
        RETURNING
          id, product_kind, category_id, name_en, name_ar, subtitle_en, subtitle_ar,
          price::float8 AS price, stock, is_featured, volume_en, volume_ar,
          notes_en, notes_ar, description_en, description_ar, badge_en, badge_ar,
          image_url, metadata
      `;

      return res.status(200).json({ ok: true, product: rows[0] });
    }

    if (req.method === 'DELETE') {
      const id = typeof req.query.id === 'string' ? req.query.id : req.body?.id;
      if (!id || typeof id !== 'string') {
        return sendError(res, 400, 'Product id is required');
      }
      await sql`DELETE FROM products WHERE id = ${id}`;
      return res.status(200).json({ ok: true, deletedId: id });
    }

    res.setHeader('Allow', 'POST, PATCH, DELETE');
    return sendError(res, 405, 'Method Not Allowed');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Admin products error';
    if (msg === 'DATABASE_URL_NOT_CONFIGURED') {
      return sendError(res, 503, 'Database not configured');
    }
    return sendError(res, 500, 'Failed to process product mutation');
  }
}

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, sendError, applySecurityHeaders } from '../_lib/db.js';
import { requireAdminSession } from '../_lib/auth.js';
import { AdminUpdateOrderSchema } from '../_lib/schemas.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (!requireAdminSession(req, res)) return;

  try {
    const sql = getDb();

    if (req.method === 'GET') {
      const [ordersRows, itemsRows, leadsRows] = await Promise.all([
        sql`
          SELECT
            id, order_number, customer_name, customer_phone, customer_city,
            currency, exchange_rate::float8 AS exchange_rate,
            total_eur::float8 AS total_eur, total_display::float8 AS total_display,
            channel, status, samples, created_at
          FROM orders
          ORDER BY created_at DESC
          LIMIT 200
        `,
        sql`
          SELECT
            order_id, product_id, product_name_en, product_name_ar,
            unit_price_eur::float8 AS unit_price_eur, quantity, engraving, ribbon_color
          FROM order_items
        `,
        sql`
          SELECT
            id, full_name, email, phone, preferred_salon, consultation_type, message, status, created_at
          FROM concierge_leads
          ORDER BY created_at DESC
          LIMIT 100
        `,
      ]);

      const itemsByOrder = new Map<string, unknown[]>();
      for (const item of itemsRows as { order_id: string }[]) {
        const list = itemsByOrder.get(item.order_id) || [];
        list.push(item);
        itemsByOrder.set(item.order_id, list);
      }

      const orders = (
        ordersRows as {
          id: string;
          order_number: string;
          customer_name: string;
          customer_phone: string;
          customer_city: string | null;
          total_eur: number;
          channel: 'online' | 'whatsapp';
          status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
          created_at: string;
        }[]
      ).map((o) => ({
        id: o.id,
        orderNumber: o.order_number,
        customerName: o.customer_name,
        customerPhone: o.customer_phone,
        customerCity: o.customer_city || '',
        total: o.total_eur,
        channel: o.channel,
        status: o.status,
        createdAt: new Date(o.created_at).toISOString().slice(0, 16).replace('T', ' '),
        items: (
          (itemsByOrder.get(o.id) || []) as {
            product_id: string;
            product_name_en: string;
            product_name_ar: string | null;
            unit_price_eur: number;
            quantity: number;
            engraving: string | null;
          }[]
        ).map((it) => ({
          id: it.product_id,
          name: `${it.quantity}x ${it.product_name_en}`,
          arabicName: it.product_name_ar || undefined,
          price: it.unit_price_eur * it.quantity,
          engraving: it.engraving || undefined,
        })),
      }));

      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ ok: true, orders, leads: leadsRows });
    }

    if (req.method === 'PATCH') {
      const parsed = AdminUpdateOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendError(res, 400, 'Invalid order status update', parsed.error.flatten());
      }

      await sql`
        UPDATE orders
        SET status = ${parsed.data.status}, updated_at = now()
        WHERE id = ${parsed.data.id}::uuid
      `;

      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, PATCH');
    return sendError(res, 405, 'Method Not Allowed');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Admin orders error';
    if (msg === 'DATABASE_URL_NOT_CONFIGURED') {
      return sendError(res, 503, 'Database not configured');
    }
    return sendError(res, 500, 'Failed to access orders');
  }
}

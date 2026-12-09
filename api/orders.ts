import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, sendError, applySecurityHeaders } from './_lib/db.js';
import { CreateOrderSchema } from './_lib/schemas.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendError(res, 405, 'Method Not Allowed');
  }

  const parsed = CreateOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, 'Invalid order payload', parsed.error.flatten());
  }

  const { customerName, customerPhone, customerCity, currency, channel, samples, items } = parsed.data;

  try {
    const sql = getDb();

    // Aggregate requested quantities per productId
    const qtyByProduct = new Map<string, number>();
    for (const line of items) {
      qtyByProduct.set(line.productId, (qtyByProduct.get(line.productId) || 0) + line.quantity);
    }
    const productIds = Array.from(qtyByProduct.keys());

    // Fetch authoritative server prices, names & stock
    const dbProducts = await sql`
      SELECT id, name_en, name_ar, price::float8 AS price, stock
      FROM products
      WHERE id = ANY(${productIds})
    `;

    const productMap = new Map<
      string,
      { id: string; name_en: string; name_ar: string; price: number; stock: number }
    >();
    for (const row of dbProducts as {
      id: string;
      name_en: string;
      name_ar: string;
      price: number;
      stock: number;
    }[]) {
      productMap.set(row.id, row);
    }

    for (const [pid, totalReqQty] of qtyByProduct.entries()) {
      const prod = productMap.get(pid);
      if (!prod) {
        return sendError(res, 400, `Unknown product: ${pid}`);
      }
      if (prod.stock < totalReqQty) {
        return sendError(
          res,
          409,
          `Insufficient stock for ${prod.name_en} (available: ${prod.stock}, requested: ${totalReqQty})`
        );
      }
    }

    // Fetch exchange rate from store_settings
    const settingsRows = await sql`
      SELECT exchange_rates FROM store_settings WHERE id = 1
    `;
    const ratesObj = (settingsRows[0]?.exchange_rates as Record<string, number> | undefined) || {
      EUR: 1,
      USD: 1.08,
      LYD: 5.25,
      AED: 3.97,
      SAR: 4.05,
    };
    const rate = typeof ratesObj[currency] === 'number' && ratesObj[currency] > 0 ? ratesObj[currency] : 1;

    // Server-side authoritative total calculation
    let totalEur = 0;
    for (const line of items) {
      const prod = productMap.get(line.productId)!;
      totalEur += prod.price * line.quantity;
    }
    totalEur = Math.round(totalEur * 100) / 100;
    const totalDisplay = Math.round(totalEur * rate);

    // Decrement stock atomically per product (only for online orders or all orders; decrementing for all orders prevents overselling)
    for (const [pid, totalReqQty] of qtyByProduct.entries()) {
      const updated = await sql`
        UPDATE products
        SET stock = stock - ${totalReqQty}, updated_at = now()
        WHERE id = ${pid} AND stock >= ${totalReqQty}
        RETURNING id
      `;
      if (updated.length === 0) {
        return sendError(res, 409, `Stock exhausted during checkout for ${pid}`);
      }
    }

    const orderNumber = `LDM-${Math.floor(100000 + Math.random() * 900000)}`;

    const insertedOrders = await sql`
      INSERT INTO orders (
        order_number, customer_name, customer_phone, customer_city,
        currency, exchange_rate, total_eur, total_display, channel, status, samples
      ) VALUES (
        ${orderNumber}, ${customerName}, ${customerPhone}, ${customerCity || null},
        ${currency}, ${rate}, ${totalEur}, ${totalDisplay}, ${channel}, 'pending',
        ${JSON.stringify(samples)}::jsonb
      )
      RETURNING id, order_number, created_at
    `;

    const createdOrder = insertedOrders[0] as {
      id: string;
      order_number: string;
      created_at: string;
    };

    for (const line of items) {
      const prod = productMap.get(line.productId)!;
      await sql`
        INSERT INTO order_items (
          order_id, product_id, product_name_en, product_name_ar,
          unit_price_eur, quantity, engraving, ribbon_color
        ) VALUES (
          ${createdOrder.id}, ${prod.id}, ${prod.name_en}, ${prod.name_ar},
          ${prod.price}, ${line.quantity}, ${line.engraving || null}, ${line.ribbonColor || null}
        )
      `;
    }

    return res.status(201).json({
      ok: true,
      order: {
        id: createdOrder.id,
        orderNumber: createdOrder.order_number,
        totalEur,
        totalDisplay,
        currency,
        channel,
        status: 'pending',
        createdAt: createdOrder.created_at,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Order creation failed';
    if (msg === 'DATABASE_URL_NOT_CONFIGURED') {
      return sendError(res, 503, 'Database not configured');
    }
    return sendError(res, 500, 'Unable to record order');
  }
}

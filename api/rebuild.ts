import type { VercelRequest, VercelResponse } from '@vercel/node';
import { timingSafeEqual } from 'node:crypto';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }
  const secret = process.env.CATALOG_WEBHOOK_SECRET;
  const supplied = req.headers['x-catalog-secret'];
  if (!secret || typeof supplied !== 'string') return res.status(401).json({ ok: false, error: 'Unauthorized' });
  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);
  if (expectedBuffer.length !== suppliedBuffer.length || !timingSafeEqual(expectedBuffer, suppliedBuffer)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hook) return res.status(503).json({ ok: false, error: 'Deploy hook is not configured' });
  try {
    const response = await fetch(hook, { method: 'POST' });
    if (!response.ok) return res.status(502).json({ ok: false, error: 'Build trigger failed' });
    return res.status(202).json({ ok: true, message: 'Build triggered' });
  } catch {
    return res.status(502).json({ ok: false, error: 'Build trigger failed' });
  }
}

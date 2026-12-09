import type { VercelRequest, VercelResponse } from '@vercel/node';
import { put } from '@vercel/blob';
import { z } from 'zod';
import { sendError, applySecurityHeaders } from '../_lib/db.js';
import { requireAdminSession } from '../_lib/auth.js';

const UploadPayloadSchema = z.object({
  filename: z.string().trim().min(1).max(140),
  contentType: z.enum(['image/webp', 'image/jpeg', 'image/png']),
  dataBase64: z.string().min(20).max(6_000_000), // ~4.5 MB max binary
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);

  if (!requireAdminSession(req, res)) return;

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendError(res, 405, 'Method Not Allowed');
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return sendError(res, 503, 'Vercel Blob storage is not configured (BLOB_READ_WRITE_TOKEN missing)');
  }

  const parsed = UploadPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, 'Invalid image upload payload', parsed.error.flatten());
  }

  const { filename, contentType, dataBase64 } = parsed.data;
  const cleanName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const buffer = Buffer.from(dataBase64, 'base64');

  if (buffer.byteLength > 4.5 * 1024 * 1024) {
    return sendError(res, 413, 'Image exceeds 4.5 MB maximum size');
  }

  try {
    const blob = await put(`products/${Date.now()}-${cleanName}`, buffer, {
      access: 'public',
      contentType,
    });

    return res.status(200).json({
      ok: true,
      url: blob.url,
    });
  } catch {
    return sendError(res, 500, 'Image upload to Vercel Blob failed');
  }
}

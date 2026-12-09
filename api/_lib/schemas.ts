import { z } from 'zod';

export const LoginSchema = z.object({
  password: z.string().min(1).max(256),
});

export const CreateOrderSchema = z.object({
  customerName: z.string().trim().min(1).max(160),
  customerPhone: z.string().trim().min(1).max(60),
  customerCity: z.string().trim().max(160).optional().default(''),
  currency: z.enum(['EUR', 'USD', 'LYD', 'AED', 'SAR']).default('EUR'),
  channel: z.enum(['online', 'whatsapp']),
  samples: z.array(z.string().max(60)).max(2).optional().default([]),
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(80),
        quantity: z.number().int().min(1).max(50),
        engraving: z.string().trim().max(40).optional().default(''),
        ribbonColor: z.string().trim().max(80).optional().default(''),
      })
    )
    .min(1)
    .max(30),
});

export const ConciergeLeadSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(60).optional().default(''),
  preferredSalon: z.string().trim().min(1).max(160),
  consultationType: z.string().trim().min(1).max(160),
  message: z.string().trim().max(2000).optional().default(''),
});

export const AdminUpsertProductSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  productKind: z.enum(['musk', 'collection', 'collector']).default('collection'),
  categoryId: z.string().trim().min(1).max(80),
  nameEn: z.string().trim().min(1).max(200),
  nameAr: z.string().trim().min(1).max(200),
  subtitleEn: z.string().trim().max(240).optional().default(''),
  subtitleAr: z.string().trim().max(240).optional().default(''),
  price: z.number().min(0).max(100000),
  stock: z.number().int().min(0).max(10000),
  isFeatured: z.boolean().optional().default(false),
  volumeEn: z.string().trim().min(1).max(120),
  volumeAr: z.string().trim().min(1).max(120),
  notesEn: z.string().trim().max(500).optional().default(''),
  notesAr: z.string().trim().max(500).optional().default(''),
  descriptionEn: z.string().trim().min(1).max(2000),
  descriptionAr: z.string().trim().min(1).max(2000),
  badgeEn: z.string().trim().max(100).optional().default(''),
  badgeAr: z.string().trim().max(100).optional().default(''),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const AdminUpdateOrderSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered']),
});

export const AdminUpdateSettingsSchema = z.object({
  whatsappNumber: z
    .string()
    .transform((s) => s.replace(/[^0-9]/g, ''))
    .refine((s) => s === '' || (s.length >= 8 && s.length <= 16), {
      message: 'WhatsApp number must be empty or 8-16 digits',
    })
    .optional(),
  defaultCurrency: z.enum(['EUR', 'USD', 'LYD', 'AED', 'SAR']).optional(),
  rates: z
    .object({
      EUR: z.literal(1),
      USD: z.number().positive().max(1000),
      LYD: z.number().positive().max(10000),
      AED: z.number().positive().max(1000),
      SAR: z.number().positive().max(1000),
    })
    .optional(),
  whatsappGreetingEn: z.string().trim().min(1).max(300).optional(),
  whatsappGreetingAr: z.string().trim().min(1).max(300).optional(),
});

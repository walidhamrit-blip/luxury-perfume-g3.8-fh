-- LA DOLCE MAISON — Production Neon PostgreSQL Schema
-- Idempotent DDL (safe to re-run)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Boutique Categories
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Unified Products & IBRAQ Musks Catalog
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  product_kind TEXT NOT NULL CHECK (product_kind IN ('musk', 'collection', 'collector')),
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  subtitle_en TEXT,
  subtitle_ar TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 20 CHECK (stock >= 0),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  volume_en TEXT NOT NULL,
  volume_ar TEXT NOT NULL,
  notes_en TEXT,
  notes_ar TEXT,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  badge_en TEXT,
  badge_ar TEXT,
  image_url TEXT,
  -- Extended Musk metadata (JSONB for colorHex, glowHex, top/heart/base notes, layering, etc.)
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_kind ON products(product_kind);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);

-- 3. Customer Orders (Online Checkout + Server-Logged WhatsApp Orders)
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_city TEXT,
  currency TEXT NOT NULL DEFAULT 'EUR',
  exchange_rate NUMERIC(12, 4) NOT NULL DEFAULT 1.0,
  total_eur NUMERIC(10, 2) NOT NULL CHECK (total_eur >= 0),
  total_display NUMERIC(12, 2) NOT NULL CHECK (total_display >= 0),
  channel TEXT NOT NULL CHECK (channel IN ('online', 'whatsapp')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered')),
  samples JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- 4. Order Line Items
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name_en TEXT NOT NULL,
  product_name_ar TEXT,
  unit_price_eur NUMERIC(10, 2) NOT NULL CHECK (unit_price_eur >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  engraving TEXT,
  ribbon_color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- 5. VIP Salon Concierge Leads
CREATE TABLE IF NOT EXISTS concierge_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  preferred_salon TEXT NOT NULL,
  consultation_type TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'scheduled', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_concierge_leads_created_at ON concierge_leads(created_at DESC);

-- 6. Store Settings (Single-row keyed configuration)
CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  brand_latin_name TEXT NOT NULL DEFAULT 'LA DOLCE MAISON' CHECK (brand_latin_name = 'LA DOLCE MAISON'),
  whatsapp_number TEXT NOT NULL DEFAULT '',
  base_currency TEXT NOT NULL DEFAULT 'EUR',
  default_currency TEXT NOT NULL DEFAULT 'EUR',
  exchange_rates JSONB NOT NULL DEFAULT '{"EUR":1,"USD":1.08,"LYD":5.25,"AED":3.97,"SAR":4.05}'::jsonb,
  whatsapp_greeting_en TEXT NOT NULL DEFAULT 'Hello LA DOLCE MAISON, I would like to order:',
  whatsapp_greeting_ar TEXT NOT NULL DEFAULT 'مرحباً LA DOLCE MAISON، أود الاستفسار وطلب المنتج التالي:',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Login Rate-Limiting Attempts (Serverless-compatible persistent rate limiter)
CREATE TABLE IF NOT EXISTS admin_login_attempts (
  ip_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  blocked_until TIMESTAMPTZ
);

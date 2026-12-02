-- POEDAGAR Horology — PostgreSQL Relational Schema
-- All monetary amounts stored as integer paise (1 INR = 100 paise)

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  edition_index TEXT NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  tagline TEXT NOT NULL,
  editorial_story TEXT NOT NULL,
  dial_color TEXT NOT NULL,
  bezel_finish TEXT NOT NULL,
  bracelet_finish TEXT NOT NULL,
  accent_hex TEXT NOT NULL,
  price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
  discount_paise INTEGER NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  is_demo_price BOOLEAN NOT NULL DEFAULT TRUE,
  stock_qty INTEGER NOT NULL DEFAULT 10 CHECK (stock_qty >= 0),
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  primary_image TEXT NOT NULL,
  gallery_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  macro_highlights_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  spec_disclaimer TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code TEXT UNIQUE NOT NULL,
  customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_mobile TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  billing_address TEXT NOT NULL,
  indian_pin TEXT NOT NULL,
  indian_state TEXT NOT NULL,
  subtotal_paise INTEGER NOT NULL,
  discount_paise INTEGER NOT NULL DEFAULT 0,
  total_paise INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_method TEXT NOT NULL DEFAULT 'gateway_pending'
    CHECK (payment_method IN ('gateway_pending', 'cod_pending', 'paid')),
  is_demo_order BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  unit_price_paise INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS concierge_enquiries (
  id SERIAL PRIMARY KEY,
  product_name TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_mobile TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT NOT NULL DEFAULT 'POEDAGAR Horology',
  support_email TEXT NOT NULL DEFAULT 'concierge@poedagar-horology.example',
  demo_pricing_active BOOLEAN NOT NULL DEFAULT TRUE,
  gateway_provider TEXT NOT NULL DEFAULT 'not_configured',
  gateway_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  cod_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_images (
  id TEXT PRIMARY KEY,
  mime_type TEXT NOT NULL,
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE store_settings
  ADD COLUMN IF NOT EXISTS shipping_charge_paise INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS free_shipping_threshold_paise INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS estimated_delivery_days TEXT NOT NULL DEFAULT '3-5 business days',
  ADD COLUMN IF NOT EXISTS whatsapp_number TEXT NOT NULL DEFAULT '';

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS shipping_paise INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS courier_name TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tracking_number TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS return_status TEXT NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS return_reason TEXT NOT NULL DEFAULT '';

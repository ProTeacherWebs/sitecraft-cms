-- SiteCraft Studio: PostgreSQL схема для Neon / Supabase
-- Локально приложение работает на встроенной SQLite БД (data/sitecraft.db).
-- Чтобы перенести схему в облачную PostgreSQL БД:
--   1. Откройте SQL Editor в Neon (console.neon.tech) или Supabase (supabase.com/dashboard).
--   2. Вставьте содержимое этого файла и нажмите Run.
--   3. Задайте DATABASE_URL в файле .env.

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL,
  name_json JSONB NOT NULL,
  site_kind TEXT NOT NULL CHECK (site_kind IN ('articles', 'products')),
  brand_json JSONB NOT NULL,
  pages_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  name_json JSONB NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_cms_categories_slug ON cms_categories (slug);

CREATE TABLE IF NOT EXISTS cms_items (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('article', 'product')),
  category_id TEXT REFERENCES cms_categories(id) ON DELETE SET NULL,
  title_json JSONB NOT NULL,
  excerpt_json JSONB NOT NULL,
  body_json JSONB NOT NULL,
  price_uzs INTEGER,
  badge_json JSONB,
  image TEXT,
  published_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cms_items_category ON cms_items (category_id);
CREATE INDEX IF NOT EXISTS idx_cms_items_kind ON cms_items (kind);

CREATE TABLE IF NOT EXISTS custom_blocks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_domain TEXT NOT NULL,
  preview_image TEXT,
  html TEXT NOT NULL,
  design_prompt TEXT NOT NULL DEFAULT '',
  fields_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_custom_blocks_created_at ON custom_blocks (created_at DESC);

CREATE TABLE IF NOT EXISTS media_assets (
  filename TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  width INTEGER,
  height INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

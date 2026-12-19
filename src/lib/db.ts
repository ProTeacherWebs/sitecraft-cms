import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createInitialTemplateData } from "@/lib/templates";
import type {
  BlockCategory,
  CmsCategory,
  CmsItem,
  CustomChromeBlock,
  LocalizedText,
  SiteBrand,
  SitePage,
  SiteProject,
  TemplateBundle,
  TemplateId,
} from "@/types/sitecraft";

const ACTIVE_PROJECT_KEY = "active";

interface DbGlobal {
  sitecraftDb?: DatabaseSync;
  sitecraftDbPath?: string;
}

const g = globalThis as unknown as DbGlobal;

function resolveDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH?.trim() || "data/sitecraft.db";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
}

function getDb(): DatabaseSync {
  const dbPath = resolveDbPath();
  if (g.sitecraftDb && g.sitecraftDbPath === dbPath) {
    return g.sitecraftDb;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      name_json TEXT NOT NULL,
      site_kind TEXT NOT NULL,
      brand_json TEXT NOT NULL,
      pages_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      name_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS cms_items (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      kind TEXT NOT NULL,
      category_id TEXT NOT NULL,
      title_json TEXT NOT NULL,
      excerpt_json TEXT NOT NULL,
      body_json TEXT NOT NULL,
      price_uzs INTEGER,
      badge_json TEXT,
      image TEXT,
      published_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS custom_blocks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      source_url TEXT NOT NULL,
      source_domain TEXT NOT NULL,
      preview_image TEXT,
      html TEXT NOT NULL,
      design_prompt TEXT NOT NULL,
      fields_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  g.sitecraftDb = db;
  g.sitecraftDbPath = dbPath;
  return db;
}

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeBundle(db: DatabaseSync, bundle: TemplateBundle): void {
  const { project, categories, items } = bundle;
  db.exec("BEGIN;");
  try {
    db.prepare(
      `INSERT INTO projects (id, template_id, name_json, site_kind, brand_json, pages_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         template_id = excluded.template_id,
         name_json = excluded.name_json,
         site_kind = excluded.site_kind,
         brand_json = excluded.brand_json,
         pages_json = excluded.pages_json,
         updated_at = excluded.updated_at`,
    ).run(
      ACTIVE_PROJECT_KEY,
      project.templateId,
      JSON.stringify(project.name),
      project.siteKind,
      JSON.stringify(project.brand),
      JSON.stringify(project.pages),
      project.updatedAt,
    );

    db.exec("DELETE FROM cms_categories;");
    const insertCat = db.prepare(
      `INSERT INTO cms_categories (id, slug, name_json, sort_order) VALUES (?, ?, ?, ?)`,
    );
    categories.forEach((cat, idx) => {
      insertCat.run(cat.id, cat.slug, JSON.stringify(cat.name), idx);
    });

    db.exec("DELETE FROM cms_items;");
    const insertItem = db.prepare(
      `INSERT INTO cms_items (
        id, slug, kind, category_id, title_json, excerpt_json, body_json,
        price_uzs, badge_json, image, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const item of items) {
      insertItem.run(
        item.id,
        item.slug,
        item.kind,
        item.categoryId,
        JSON.stringify(item.title),
        JSON.stringify(item.excerpt),
        JSON.stringify(item.body),
        item.priceUzs ?? null,
        item.badge ? JSON.stringify(item.badge) : null,
        item.image ?? null,
        item.publishedAt,
      );
    }
    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}

export function listCategories(): CmsCategory[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, slug, name_json FROM cms_categories ORDER BY sort_order ASC, id ASC`,
    )
    .all() as Array<{ id: string; slug: string; name_json: string }>;

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: safeParseJson<LocalizedText>(row.name_json, { ru: row.slug, uz: row.slug }),
  }));
}

export function upsertCategory(category: CmsCategory): CmsCategory {
  const db = getDb();
  const countRow = db.prepare("SELECT COUNT(*) as c FROM cms_categories").get() as { c: number };
  db.prepare(
    `INSERT INTO cms_categories (id, slug, name_json, sort_order)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       slug = excluded.slug,
       name_json = excluded.name_json`,
  ).run(category.id, category.slug, JSON.stringify(category.name), countRow.c);
  return category;
}

export function deleteCategory(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM cms_categories WHERE id = ?").run(id);
  if (Number(res.changes) > 0) {
    db.prepare("UPDATE cms_items SET category_id = '' WHERE category_id = ?").run(id);
    return true;
  }
  return false;
}

export function listItems(): CmsItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, slug, kind, category_id, title_json, excerpt_json, body_json,
              price_uzs, badge_json, image, published_at
       FROM cms_items
       ORDER BY published_at DESC, id DESC`,
    )
    .all() as Array<{
    id: string;
    slug: string;
    kind: string;
    category_id: string;
    title_json: string;
    excerpt_json: string;
    body_json: string;
    price_uzs: number | null;
    badge_json: string | null;
    image: string | null;
    published_at: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    kind: row.kind === "product" ? "product" : "article",
    categoryId: row.category_id,
    title: safeParseJson<LocalizedText>(row.title_json, { ru: "", uz: "" }),
    excerpt: safeParseJson<LocalizedText>(row.excerpt_json, { ru: "", uz: "" }),
    body: safeParseJson<LocalizedText>(row.body_json, { ru: "", uz: "" }),
    priceUzs: row.price_uzs ?? undefined,
    badge: row.badge_json ? safeParseJson<LocalizedText>(row.badge_json, { ru: "", uz: "" }) : undefined,
    image: row.image ?? undefined,
    publishedAt: row.published_at,
  }));
}

export function upsertItem(item: CmsItem): CmsItem {
  const db = getDb();
  db.prepare(
    `INSERT INTO cms_items (
      id, slug, kind, category_id, title_json, excerpt_json, body_json,
      price_uzs, badge_json, image, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      slug = excluded.slug,
      kind = excluded.kind,
      category_id = excluded.category_id,
      title_json = excluded.title_json,
      excerpt_json = excluded.excerpt_json,
      body_json = excluded.body_json,
      price_uzs = excluded.price_uzs,
      badge_json = excluded.badge_json,
      image = excluded.image,
      published_at = excluded.published_at`,
  ).run(
    item.id,
    item.slug,
    item.kind,
    item.categoryId,
    JSON.stringify(item.title),
    JSON.stringify(item.excerpt),
    JSON.stringify(item.body),
    item.priceUzs ?? null,
    item.badge ? JSON.stringify(item.badge) : null,
    item.image ?? null,
    item.publishedAt,
  );
  return item;
}

export function deleteItem(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM cms_items WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

export function listCustomBlocks(): CustomChromeBlock[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, name, category, source_url, source_domain, preview_image,
              html, design_prompt, fields_json, created_at
       FROM custom_blocks
       ORDER BY created_at DESC`,
    )
    .all() as Array<{
    id: string;
    name: string;
    category: string;
    source_url: string;
    source_domain: string;
    preview_image: string | null;
    html: string;
    design_prompt: string;
    fields_json: string;
    created_at: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category as BlockCategory,
    sourceUrl: row.source_url,
    sourceDomain: row.source_domain,
    previewImage: row.preview_image ?? undefined,
    html: row.html,
    designPrompt: row.design_prompt,
    fields: safeParseJson<{ ru: Record<string, string>; uz: Record<string, string> }>(
      row.fields_json,
      { ru: {}, uz: {} },
    ),
    createdAt: row.created_at,
  }));
}

export function insertCustomBlock(block: CustomChromeBlock): CustomChromeBlock {
  const db = getDb();
  db.prepare(
    `INSERT INTO custom_blocks (
      id, name, category, source_url, source_domain, preview_image,
      html, design_prompt, fields_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      source_url = excluded.source_url,
      source_domain = excluded.source_domain,
      preview_image = excluded.preview_image,
      html = excluded.html,
      design_prompt = excluded.design_prompt,
      fields_json = excluded.fields_json`,
  ).run(
    block.id,
    block.name,
    block.category,
    block.sourceUrl,
    block.sourceDomain,
    block.previewImage ?? null,
    block.html,
    block.designPrompt,
    JSON.stringify(block.fields),
    block.createdAt,
  );
  return block;
}

export function deleteCustomBlock(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM custom_blocks WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

export function getStudioState(): TemplateBundle {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT template_id, name_json, site_kind, brand_json, pages_json, updated_at
       FROM projects WHERE id = ?`,
    )
    .get(ACTIVE_PROJECT_KEY) as
    | {
        template_id: string;
        name_json: string;
        site_kind: string;
        brand_json: string;
        pages_json: string;
        updated_at: string;
      }
    | undefined;

  if (!row) {
    const seed = createInitialTemplateData("shop");
    writeBundle(db, seed);
    return seed;
  }

  const project: SiteProject = {
    id: ACTIVE_PROJECT_KEY,
    templateId: row.template_id as TemplateId,
    name: safeParseJson<LocalizedText>(row.name_json, { ru: "SiteCraft", uz: "SiteCraft" }),
    siteKind: row.site_kind === "products" ? "products" : "articles",
    brand: safeParseJson<SiteBrand>(row.brand_json, createInitialTemplateData("shop").project.brand),
    pages: safeParseJson<SitePage[]>(row.pages_json, []),
    updatedAt: row.updated_at,
  };

  return {
    project,
    categories: listCategories(),
    items: listItems(),
  };
}

export function saveProject(project: SiteProject): SiteProject {
  const db = getDb();
  const updatedAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO projects (id, template_id, name_json, site_kind, brand_json, pages_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       template_id = excluded.template_id,
       name_json = excluded.name_json,
       site_kind = excluded.site_kind,
       brand_json = excluded.brand_json,
       pages_json = excluded.pages_json,
       updated_at = excluded.updated_at`,
  ).run(
    ACTIVE_PROJECT_KEY,
    project.templateId,
    JSON.stringify(project.name),
    project.siteKind,
    JSON.stringify(project.brand),
    JSON.stringify(project.pages),
    updatedAt,
  );
  return { ...project, id: ACTIVE_PROJECT_KEY, updatedAt };
}

export function switchTemplate(templateId: TemplateId): TemplateBundle {
  const db = getDb();
  const bundle = createInitialTemplateData(templateId);
  bundle.project.id = ACTIVE_PROJECT_KEY;
  bundle.project.updatedAt = new Date().toISOString();
  writeBundle(db, bundle);
  return bundle;
}

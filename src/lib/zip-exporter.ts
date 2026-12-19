import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import { generateProjectCss } from "@/lib/style-generator";
import {
  buildPaletteAdaptationCss,
  compileTailwindClasses,
} from "@/lib/tailwind-runtime";
import { escapeHtml } from "@/lib/sanitize-html";
import { readUploadedMedia } from "@/lib/media";
import { formatUzs } from "@/lib/templates";
import type {
  BlockInstance,
  CmsCategory,
  CmsItem,
  SitePage,
  SiteProject,
  TemplateBundle,
} from "@/types/sitecraft";

const BUILTIN_DIR = path.resolve(process.cwd(), "public", "builtin");

function getText(
  block: BlockInstance,
  key: string,
): { ru: string; uz: string } {
  const ru = block.content.ru?.[key] ?? "";
  const uz = block.content.uz?.[key]?.trim() ? block.content.uz[key] : ru;
  return { ru, uz };
}

function i18nAttrs(ru: string, uz: string): string {
  const safeRu = escapeHtml(ru);
  const safeUz = escapeHtml(uz || ru);
  return `data-i18n-ru="${safeRu}" data-i18n-uz="${safeUz}"`;
}

function collectMediaUrls(bundle: TemplateBundle): string[] {
  const urls = new Set<string>();
  const maybeAdd = (raw?: string) => {
    if (!raw?.trim()) return;
    if (raw.startsWith("/api/media/file/") || raw.startsWith("/builtin/")) {
      urls.add(raw.trim());
    }
  };

  for (const page of bundle.project.pages) {
    for (const block of page.blocks) {
      maybeAdd(block.media?.image);
      maybeAdd(block.design.backgroundImage);
      maybeAdd(block.design.responsive?.tablet?.backgroundImage);
      maybeAdd(block.design.responsive?.mobile?.backgroundImage);
      for (const val of Object.values(block.content.ru ?? {})) {
        if (typeof val === "string") maybeAdd(val);
      }
      for (const val of Object.values(block.content.uz ?? {})) {
        if (typeof val === "string") maybeAdd(val);
      }
      if (block.chromeMeta?.rawHtml) {
        const srcMatches = block.chromeMeta.rawHtml.matchAll(
          /\bsrc\s*=\s*["'](\/(?:api\/media\/file|builtin)\/[^"']+)["']/gi,
        );
        for (const m of srcMatches) maybeAdd(m[1]);
      }
    }
  }

  for (const item of bundle.items) {
    maybeAdd(item.image);
  }

  return Array.from(urls);
}

function assetFilenameFromUrl(url: string): string {
  if (url.startsWith("/api/media/file/")) {
    return decodeURIComponent(url.slice("/api/media/file/".length));
  }
  if (url.startsWith("/builtin/")) {
    return decodeURIComponent(url.slice("/builtin/".length));
  }
  return "";
}

export function getPlannedExportFiles(
  project: SiteProject,
  items: CmsItem[],
): string[] {
  const fakeBundle: TemplateBundle = { project, categories: [], items };
  const mediaFiles = collectMediaUrls(fakeBundle)
    .map(assetFilenameFromUrl)
    .filter(Boolean)
    .map((f) => `assets/${f}`);

  return [
    ...project.pages.map((p) => `${p.slug}.html`),
    ...items.map((i) => `items/${i.slug}.html`),
    "styles.css",
    "app.js",
    ...mediaFiles,
  ];
}

function rewriteAssetPath(
  rawUrl: string | undefined,
  assetMap: Map<string, string>,
  prefix: string,
): string {
  if (!rawUrl) return "";
  const file = assetMap.get(rawUrl);
  if (file) return `${prefix}assets/${file}`;
  return rawUrl;
}

function injectChromeI18nAndAssets(
  html: string,
  ruFields: Record<string, string>,
  uzFields: Record<string, string>,
  assetMap: Map<string, string>,
  prefix: string,
): string {
  let out = html;

  // Переписываем src у <img> на локальные assets/
  out = out.replace(
    /\bsrc\s*=\s*(["'])(\/(?:api\/media\/file|builtin)\/[^"']+)\1/gi,
    (_full, q: string, url: string) => {
      const mapped = rewriteAssetPath(url, assetMap, prefix);
      return `src=${q}${escapeHtml(mapped)}${q}`;
    },
  );

  // Добавляем data-i18n-ru/uz и подставляем RU-значение по умолчанию для data-field
  out = out.replace(
    /<img\b([^>]*?)\bdata-field\s*=\s*["']([^"']+)["']([^>]*)>/gi,
    (full, before: string, rawKey: string, after: string) => {
      const key = rawKey.trim();
      const val = ruFields[key] ?? "";
      if (!val) return full;
      const mapped = rewriteAssetPath(val, assetMap, prefix);
      const attrs = `${before} data-field="${escapeHtml(key)}" ${after}`;
      if (/\bsrc\s*=/i.test(attrs)) {
        return `<img${attrs.replace(/\bsrc\s*=\s*["'][^"']*["']/i, `src="${escapeHtml(mapped)}"`)}>`;
      }
      return `<img src="${escapeHtml(mapped)}"${attrs}>`;
    },
  );

  out = out.replace(
    /<([a-z0-9]+)\b([^>]*\bdata-field\s*=\s*["']([^"']+)["'][^>]*)>([\s\S]*?)<\/\1>/gi,
    (full, tag: string, attrs: string, rawKey: string, inner: string) => {
      if (inner.includes("data-field=")) return full;
      const key = rawKey.trim();
      const ru = ruFields[key] !== undefined && ruFields[key] !== "" ? ruFields[key] : inner.replace(/<[^>]+>/g, "").trim();
      const uz = uzFields[key] !== undefined && uzFields[key] !== "" ? uzFields[key] : ru;
      return `<${tag}${attrs} ${i18nAttrs(ru, uz)}>${escapeHtml(ru)}</${tag}>`;
    },
  );

  return out;
}

function renderBlockHtml(
  block: BlockInstance,
  categories: CmsCategory[],
  items: CmsItem[],
  assetMap: Map<string, string>,
  prefix: string,
): string {
  if (block.hidden) return "";

  const bgImg = block.design.backgroundImage
    ? `<img class="sc-bg-img" src="${escapeHtml(rewriteAssetPath(block.design.backgroundImage, assetMap, prefix))}" alt="" aria-hidden="true" /><div class="sc-bg-overlay" aria-hidden="true"></div>`
    : "";

  let inner = "";

  if (block.type === "navbar") {
    const brand = getText(block, "brand");
    const cta = getText(block, "ctaLabel");
    const ctaHref = block.content.ru?.ctaHref || "#contact";
    const links = [1, 2, 3, 4]
      .map((i) => {
        const lbl = getText(block, `link${i}Label`);
        const href = block.content.ru?.[`link${i}Href`] || "#";
        if (!lbl.ru) return "";
        return `<a href="${escapeHtml(href)}" ${i18nAttrs(lbl.ru, lbl.uz)}>${escapeHtml(lbl.ru)}</a>`;
      })
      .join("");

    inner = `<header class="sc-layout sc-navbar-inner">
      <a class="sc-brand" href="${prefix}index.html" ${i18nAttrs(brand.ru, brand.uz)}>${escapeHtml(brand.ru)}</a>
      <nav class="sc-nav">${links}</nav>
      <div class="sc-navbar-actions">
        <div class="sc-lang-switch" role="group" aria-label="Language">
          <button type="button" data-lang-btn="ru" class="active">RU</button>
          <button type="button" data-lang-btn="uz">UZ</button>
        </div>
        ${cta.ru ? `<a class="sc-btn sc-btn-sm" href="${escapeHtml(ctaHref)}" ${i18nAttrs(cta.ru, cta.uz)}>${escapeHtml(cta.ru)}</a>` : ""}
      </div>
    </header>`;
  } else if (block.type === "chrome" && block.chromeMeta) {
    const scopeId = `sc-chrome-${block.id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const cls = block.chromeMeta.adaptToPalette ? ' class="sc-adapt-palette"' : "";
    const chromeHtml = injectChromeI18nAndAssets(
      block.chromeMeta.rawHtml,
      block.content.ru ?? {},
      block.content.uz ?? {},
      assetMap,
      prefix,
    );
    inner = `<div data-chrome-scope="${scopeId}"${cls}>${chromeHtml}</div>`;
  } else if (block.type === "hero") {
    const eyebrow = getText(block, "eyebrow");
    const title = getText(block, "title");
    const subtitle = getText(block, "subtitle");
    const cta = getText(block, "ctaLabel");
    const cta2 = getText(block, "ctaSecondary");
    const href = block.content.ru?.ctaHref || "#feed";
    const imgUrl = rewriteAssetPath(block.media?.image, assetMap, prefix);
    const mediaFirst = block.design.layoutMode === "media-left";
    const stacked = block.design.layoutMode === "stacked";

    const textCol = `<div class="sc-hero-text" style="text-align:${block.design.horizontalAlign}">
      ${eyebrow.ru ? `<span class="sc-eyebrow" ${i18nAttrs(eyebrow.ru, eyebrow.uz)}>${escapeHtml(eyebrow.ru)}</span>` : ""}
      <h1 class="sc-heading" ${i18nAttrs(title.ru, title.uz)}>${escapeHtml(title.ru)}</h1>
      <p class="sc-lead" ${i18nAttrs(subtitle.ru, subtitle.uz)}>${escapeHtml(subtitle.ru)}</p>
      <div class="sc-actions">
        <a class="sc-btn" href="${escapeHtml(href)}" ${i18nAttrs(cta.ru, cta.uz)}>${escapeHtml(cta.ru)}</a>
        ${cta2.ru ? `<a class="sc-btn-outline" href="${escapeHtml(href)}" ${i18nAttrs(cta2.ru, cta2.uz)}>${escapeHtml(cta2.ru)}</a>` : ""}
      </div>
    </div>`;

    const imgCol = imgUrl
      ? `<div class="sc-hero-media"><img class="sc-card" src="${escapeHtml(imgUrl)}" alt="${escapeHtml(block.media?.imageAlt?.ru ?? title.ru)}" width="960" height="640" fetchpriority="high" /></div>`
      : "";

    inner = `<div class="sc-layout sc-split ${stacked ? "sc-stacked" : ""}">${mediaFirst ? imgCol + textCol : textCol + imgCol}</div>`;
  } else if (block.type === "split") {
    const eyebrow = getText(block, "eyebrow");
    const title = getText(block, "title");
    const body = getText(block, "body");
    const caption = getText(block, "caption");
    const cta = getText(block, "ctaLabel");
    const href = block.content.ru?.ctaHref || "#contact";
    const imgUrl = rewriteAssetPath(block.media?.image, assetMap, prefix);
    const mediaFirst = block.design.layoutMode === "media-left";
    const stacked = block.design.layoutMode === "stacked";

    const imgCol = imgUrl
      ? `<figure class="sc-figure"><img class="sc-card" src="${escapeHtml(imgUrl)}" alt="${escapeHtml(block.media?.imageAlt?.ru ?? title.ru)}" width="960" height="640" />${caption.ru ? `<figcaption ${i18nAttrs(caption.ru, caption.uz)}>${escapeHtml(caption.ru)}</figcaption>` : ""}</figure>`
      : "";

    const textCol = `<div class="sc-hero-text" style="text-align:${block.design.horizontalAlign}">
      ${eyebrow.ru ? `<span class="sc-eyebrow" ${i18nAttrs(eyebrow.ru, eyebrow.uz)}>${escapeHtml(eyebrow.ru)}</span>` : ""}
      <h2 class="sc-heading" ${i18nAttrs(title.ru, title.uz)}>${escapeHtml(title.ru)}</h2>
      <p class="sc-lead" ${i18nAttrs(body.ru, body.uz)}>${escapeHtml(body.ru)}</p>
      ${cta.ru ? `<div class="sc-actions"><a class="sc-btn" href="${escapeHtml(href)}" ${i18nAttrs(cta.ru, cta.uz)}>${escapeHtml(cta.ru)}</a></div>` : ""}
    </div>`;

    inner = `<div class="sc-split ${stacked ? "sc-stacked" : ""}">${mediaFirst ? imgCol + textCol : textCol + imgCol}</div>`;
  } else if (block.type === "features") {
    const eyebrow = getText(block, "eyebrow");
    const title = getText(block, "title");
    const cards = [1, 2, 3, 4]
      .map((i) => {
        const t = getText(block, `item${i}Title`);
        const d = getText(block, `item${i}Text`);
        if (!t.ru && i > 3) return "";
        return `<article class="sc-card sc-feature-card">
          <span class="sc-num">0${i}</span>
          <h3 ${i18nAttrs(t.ru, t.uz)}>${escapeHtml(t.ru)}</h3>
          <p ${i18nAttrs(d.ru, d.uz)}>${escapeHtml(d.ru)}</p>
        </article>`;
      })
      .join("");

    inner = `<div class="sc-section-head" style="text-align:${block.design.horizontalAlign}">
      ${eyebrow.ru ? `<span class="sc-eyebrow" ${i18nAttrs(eyebrow.ru, eyebrow.uz)}>${escapeHtml(eyebrow.ru)}</span>` : ""}
      <h2 class="sc-heading" ${i18nAttrs(title.ru, title.uz)}>${escapeHtml(title.ru)}</h2>
    </div>
    <div class="sc-layout sc-grid">${cards}</div>`;
  } else if (block.type === "metrics") {
    const title = getText(block, "title");
    const metrics = [1, 2, 3]
      .map((i) => {
        const v = getText(block, `metric${i}Value`);
        const l = getText(block, `metric${i}Label`);
        return `<div class="sc-metric" style="text-align:${block.design.horizontalAlign}">
          <span class="sc-metric-val" ${i18nAttrs(v.ru, v.uz)}>${escapeHtml(v.ru)}</span>
          <span class="sc-metric-lbl" ${i18nAttrs(l.ru, l.uz)}>${escapeHtml(l.ru)}</span>
        </div>`;
      })
      .join("");

    inner = `<h2 class="sc-heading" style="text-align:${block.design.horizontalAlign}" ${i18nAttrs(title.ru, title.uz)}>${escapeHtml(title.ru)}</h2>
    <div class="sc-layout sc-grid sc-metrics-row">${metrics}</div>`;
  } else if (block.type === "pricing") {
    const eyebrow = getText(block, "eyebrow");
    const title = getText(block, "title");
    const cta = getText(block, "ctaLabel");
    const href = block.content.ru?.ctaHref || "#contact";
    const plans = [1, 2]
      .map((i) => {
        const n = getText(block, `plan${i}Name`);
        const p = getText(block, `plan${i}Price`);
        const d = getText(block, `plan${i}Desc`);
        return `<article class="sc-card sc-plan ${i === 2 ? "sc-plan-featured" : ""}">
          <h3 ${i18nAttrs(n.ru, n.uz)}>${escapeHtml(n.ru)}</h3>
          <div class="sc-price" ${i18nAttrs(p.ru, p.uz)}>${escapeHtml(p.ru)}</div>
          <p ${i18nAttrs(d.ru, d.uz)}>${escapeHtml(d.ru)}</p>
          <a class="${i === 2 ? "sc-btn" : "sc-btn-outline"}" href="${escapeHtml(href)}" ${i18nAttrs(cta.ru, cta.uz)}>${escapeHtml(cta.ru)}</a>
        </article>`;
      })
      .join("");

    inner = `<div class="sc-section-head" style="text-align:${block.design.horizontalAlign}">
      ${eyebrow.ru ? `<span class="sc-eyebrow" ${i18nAttrs(eyebrow.ru, eyebrow.uz)}>${escapeHtml(eyebrow.ru)}</span>` : ""}
      <h2 class="sc-heading" ${i18nAttrs(title.ru, title.uz)}>${escapeHtml(title.ru)}</h2>
    </div>
    <div class="sc-layout sc-grid sc-grid-2">${plans}</div>`;
  } else if (block.type === "feed") {
    const eyebrow = getText(block, "eyebrow");
    const title = getText(block, "title");
    const subtitle = getText(block, "subtitle");
    const filterButtons = [
      `<button type="button" class="sc-filter active" data-feed-filter="all" data-i18n-ru="Все" data-i18n-uz="Barchasi">Все</button>`,
      ...categories.map(
        (cat) =>
          `<button type="button" class="sc-filter" data-feed-filter="${escapeHtml(cat.id)}" ${i18nAttrs(cat.name.ru, cat.name.uz)}>${escapeHtml(cat.name.ru)}</button>`,
      ),
    ].join("");

    const cards = items
      .map((item) => {
        const cat = categories.find((c) => c.id === item.categoryId);
        const imgUrl = rewriteAssetPath(item.image, assetMap, prefix);
        return `<article class="sc-card sc-feed-card" data-feed-card data-cat="${escapeHtml(item.categoryId)}">
          ${
            imgUrl
              ? `<div class="sc-feed-img"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title.ru)}" width="640" height="426" loading="lazy" />${
                  item.badge?.ru
                    ? `<span class="sc-badge" ${i18nAttrs(item.badge.ru, item.badge.uz)}>${escapeHtml(item.badge.ru)}</span>`
                    : ""
                }</div>`
              : ""
          }
          <div class="sc-feed-body">
            <div class="sc-feed-meta">
              <span ${cat ? i18nAttrs(cat.name.ru, cat.name.uz) : ""}>${escapeHtml(cat?.name.ru ?? "")}</span>
              <time>${escapeHtml(item.publishedAt)}</time>
            </div>
            <h3><a href="${prefix}items/${escapeHtml(item.slug)}.html" ${i18nAttrs(item.title.ru, item.title.uz)}>${escapeHtml(item.title.ru)}</a></h3>
            <p ${i18nAttrs(item.excerpt.ru, item.excerpt.uz)}>${escapeHtml(item.excerpt.ru)}</p>
            ${
              item.kind === "product" && typeof item.priceUzs === "number"
                ? `<div class="sc-price-sm">${escapeHtml(formatUzs(item.priceUzs))}</div>`
                : ""
            }
          </div>
        </article>`;
      })
      .join("");

    inner = `<div id="feed" class="sc-section-head" style="text-align:${block.design.horizontalAlign}">
      ${eyebrow.ru ? `<span class="sc-eyebrow" ${i18nAttrs(eyebrow.ru, eyebrow.uz)}>${escapeHtml(eyebrow.ru)}</span>` : ""}
      <h2 class="sc-heading" ${i18nAttrs(title.ru, title.uz)}>${escapeHtml(title.ru)}</h2>
      ${subtitle.ru ? `<p class="sc-lead" ${i18nAttrs(subtitle.ru, subtitle.uz)}>${escapeHtml(subtitle.ru)}</p>` : ""}
    </div>
    <div class="sc-filters" data-feed-group>${filterButtons}</div>
    <div class="sc-layout sc-grid">${cards}</div>`;
  } else if (block.type === "cta") {
    const eyebrow = getText(block, "eyebrow");
    const title = getText(block, "title");
    const subtitle = getText(block, "subtitle");
    const cta = getText(block, "ctaLabel");
    const note = getText(block, "note");
    const href = block.content.ru?.ctaHref || "mailto:info@example.uz";

    inner = `<div id="contact" class="sc-cta-box" style="text-align:${block.design.horizontalAlign}">
      ${eyebrow.ru ? `<span class="sc-eyebrow" ${i18nAttrs(eyebrow.ru, eyebrow.uz)}>${escapeHtml(eyebrow.ru)}</span>` : ""}
      <h2 class="sc-heading" ${i18nAttrs(title.ru, title.uz)}>${escapeHtml(title.ru)}</h2>
      <p class="sc-lead" ${i18nAttrs(subtitle.ru, subtitle.uz)}>${escapeHtml(subtitle.ru)}</p>
      <div class="sc-actions">
        <a class="sc-btn" href="${escapeHtml(href)}" ${i18nAttrs(cta.ru, cta.uz)}>${escapeHtml(cta.ru)}</a>
        ${note.ru ? `<span class="sc-note" ${i18nAttrs(note.ru, note.uz)}>${escapeHtml(note.ru)}</span>` : ""}
      </div>
    </div>`;
  } else if (block.type === "text") {
    const title = getText(block, "title");
    const body = getText(block, "body");
    inner = `<div style="text-align:${block.design.horizontalAlign}">
      <h2 class="sc-heading" ${i18nAttrs(title.ru, title.uz)}>${escapeHtml(title.ru)}</h2>
      <p class="sc-lead" ${i18nAttrs(body.ru, body.uz)}>${escapeHtml(body.ru)}</p>
    </div>`;
  } else if (block.type === "footer") {
    const brand = getText(block, "brand");
    const address = getText(block, "address");
    const phone = getText(block, "phone");
    const email = getText(block, "email");
    const copyright = getText(block, "copyright");
    inner = `<div class="sc-layout sc-footer">
      <div>
        <strong ${i18nAttrs(brand.ru, brand.uz)}>${escapeHtml(brand.ru)}</strong>
        <p ${i18nAttrs(address.ru, address.uz)}>${escapeHtml(address.ru)}</p>
      </div>
      <div class="sc-footer-meta">
        <span>${escapeHtml(phone.ru)}</span>
        <span>${escapeHtml(email.ru)}</span>
        <small ${i18nAttrs(copyright.ru, copyright.uz)}>${escapeHtml(copyright.ru)}</small>
      </div>
    </div>`;
  }

  return `<section class="sc-section" data-block-id="${escapeHtml(block.id)}" data-block-type="${escapeHtml(block.type)}">
    ${bgImg}
    <div class="sc-container">${inner}</div>
  </section>`;
}

function buildPageShell(
  project: SiteProject,
  pageTitle: { ru: string; uz: string },
  activeSlug: string,
  bodyHtml: string,
  prefix: string,
  hasNavbarBlock = false,
): string {
  const navLinks = project.pages
    .map((p) => {
      const active = p.slug === activeSlug ? ' class="active"' : "";
      return `<a href="${prefix}${escapeHtml(p.slug)}.html"${active} ${i18nAttrs(p.title.ru, p.title.uz)}>${escapeHtml(p.title.ru)}</a>`;
    })
    .join("");

  const fallbackHeader = hasNavbarBlock
    ? ""
    : `<header class="sc-site-header">
    <div class="sc-site-header-inner">
      <a class="sc-brand" href="${prefix}index.html" ${i18nAttrs(project.name.ru, project.name.uz)}>${escapeHtml(project.name.ru)}</a>
      <nav class="sc-nav">${navLinks}</nav>
      <div class="sc-lang-switch" role="group" aria-label="Language">
        <button type="button" data-lang-btn="ru" class="active">RU</button>
        <button type="button" data-lang-btn="uz">UZ</button>
      </div>
    </div>
  </header>`;

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(pageTitle.ru)} | ${escapeHtml(project.name.ru)}</title>
  <link rel="stylesheet" href="${prefix}styles.css" />
</head>
<body>
  ${fallbackHeader}
  <main>${bodyHtml}</main>
  <script src="${prefix}app.js" defer></script>
</body>
</html>`;
}

function buildBaseStyles(project: SiteProject): string {
  return `*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: ${project.brand.ink}; background: #ffffff; line-height: 1.5; }
img { max-width: 100%; height: auto; display: block; }
a { color: inherit; }

.sc-site-header { position: sticky; top: 0; z-index: 40; background: #ffffff; border-bottom: 1px solid rgba(0,0,0,0.1); }
.sc-site-header-inner { max-width: 1200px; margin: 0 auto; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.sc-brand { font-weight: 800; text-decoration: none; font-size: 16px; color: ${project.brand.primary}; }
.sc-nav { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.sc-nav a { text-decoration: none; font-size: 14px; font-weight: 600; opacity: 0.72; }
.sc-nav a.active, .sc-nav a:hover { opacity: 1; color: ${project.brand.accent}; }
.sc-lang-switch { display: inline-flex; border: 1px solid rgba(0,0,0,0.16); border-radius: 4px; overflow: hidden; }
.sc-lang-switch button { border: 0; background: transparent; padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
.sc-lang-switch button.active { background: ${project.brand.accent}; color: #fffdfb; }

.sc-navbar-inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; }
.sc-navbar-actions { display: flex; align-items: center; gap: 10px; }
.sc-btn-sm { padding: 7px 14px; font-size: 12px; }
.sc-section { position: relative; display: flex; flex-direction: column; overflow: hidden; }
.sc-bg-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
.sc-bg-overlay { position: absolute; inset: 0; background: #0e0d0c; opacity: 0.45; z-index: 1; }
.sc-container { width: 100%; max-width: 1160px; margin: 0 auto; position: relative; z-index: 2; }
.sc-split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px; align-items: center; }
.sc-split.sc-stacked { grid-template-columns: 1fr; }
.sc-hero-text { display: flex; flex-direction: column; gap: 14px; }
.sc-eyebrow { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: ${project.brand.accent}; }
.sc-heading { margin: 0; line-height: 1.12; }
.sc-lead { margin: 0; opacity: 0.84; max-width: 60ch; }
.sc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding-top: 6px; }
.sc-btn { display: inline-flex; align-items: center; justify-content: center; padding: 11px 20px; text-decoration: none; font-size: 14px; font-weight: 700; background: ${project.brand.accent}; color: #fffdfb; border-radius: 4px; }
.sc-btn-outline { display: inline-flex; align-items: center; justify-content: center; padding: 11px 20px; text-decoration: none; font-size: 14px; font-weight: 700; border: 1px solid rgba(0,0,0,0.22); border-radius: 4px; }
.sc-figure { margin: 0; }
.sc-figure figcaption { font-size: 12px; opacity: 0.7; margin-top: 8px; }
.sc-section-head { margin-bottom: 24px; display: flex; flex-direction: column; gap: 8px; }
.sc-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.sc-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sc-card { border: 1px solid rgba(0,0,0,0.12); border-radius: 8px; overflow: hidden; }
.sc-feature-card { padding: 20px; display: flex; flex-direction: column; gap: 8px; }
.sc-feature-card h3, .sc-feature-card p { margin: 0; }
.sc-num { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 700; color: ${project.brand.accent}; }
.sc-metrics-row { border-top: 1px solid rgba(255,255,255,0.18); padding-top: 24px; }
.sc-metric { display: flex; flex-direction: column; gap: 4px; }
.sc-metric-val { font-family: ui-monospace, monospace; font-size: 32px; font-weight: 700; color: ${project.brand.accent}; }
.sc-metric-lbl { font-size: 13px; opacity: 0.78; }
.sc-plan { padding: 24px; display: flex; flex-direction: column; gap: 12px; }
.sc-plan h3, .sc-plan p { margin: 0; }
.sc-plan-featured { border-width: 2px; border-color: ${project.brand.accent}; }
.sc-price, .sc-price-sm { font-family: ui-monospace, monospace; font-weight: 700; color: ${project.brand.accent}; }
.sc-price { font-size: 26px; }
.sc-price-sm { font-size: 15px; padding-top: 8px; border-top: 1px solid rgba(0,0,0,0.08); }
.sc-filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
.sc-filter { border: 1px solid rgba(0,0,0,0.18); background: transparent; padding: 7px 14px; border-radius: 4px; font-size: 13px; font-weight: 700; cursor: pointer; }
.sc-filter.active { background: ${project.brand.accent}; border-color: ${project.brand.accent}; color: #fffdfb; }
.sc-feed-card { display: flex; flex-direction: column; background: #ffffff; }
.sc-feed-img { position: relative; aspect-ratio: 3/2; overflow: hidden; background: #e5e0d8; }
.sc-feed-img img { width: 100%; height: 100%; object-fit: cover; }
.sc-badge { position: absolute; top: 10px; left: 10px; padding: 3px 8px; font-size: 11px; font-weight: 700; background: ${project.brand.accent}; color: #fffdfb; border-radius: 3px; }
.sc-feed-body { padding: 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.sc-feed-body h3, .sc-feed-body p { margin: 0; }
.sc-feed-body h3 a { text-decoration: none; }
.sc-feed-meta { display: flex; justify-content: space-between; font-size: 11px; opacity: 0.7; font-weight: 700; text-transform: uppercase; }
.sc-cta-box { display: flex; flex-direction: column; gap: 12px; }
.sc-note { font-size: 12px; opacity: 0.72; }
.sc-footer { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
.sc-footer p { margin: 4px 0 0; opacity: 0.76; font-size: 13px; }
.sc-footer-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; font-family: ui-monospace, monospace; font-size: 13px; }
.sc-item-detail { max-width: 820px; margin: 40px auto; padding: 0 24px 64px; display: flex; flex-direction: column; gap: 18px; }
.sc-back { text-decoration: none; font-size: 13px; font-weight: 700; color: ${project.brand.accent}; }

@media (max-width: 768px) {
  .sc-split, .sc-grid, .sc-grid-2 { grid-template-columns: 1fr !important; }
  .sc-footer-meta { align-items: flex-start; }
}`;
}

function buildAppJs(): string {
  return `(function () {
  var STORAGE_KEY = "sc_lang";
  function applyLang(lang) {
    document.documentElement.lang = lang;
    var buttons = document.querySelectorAll("[data-lang-btn]");
    for (var i = 0; i < buttons.length; i++) {
      var active = buttons[i].getAttribute("data-lang-btn") === lang;
      buttons[i].classList.toggle("active", active);
    }
    var nodes = document.querySelectorAll("[data-i18n-ru]");
    for (var j = 0; j < nodes.length; j++) {
      var val = nodes[j].getAttribute(lang === "uz" ? "data-i18n-uz" : "data-i18n-ru");
      if (val !== null) nodes[j].textContent = val;
    }
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }

  var initial = "ru";
  try { initial = localStorage.getItem(STORAGE_KEY) || "ru"; } catch (e) {}
  applyLang(initial === "uz" ? "uz" : "ru");

  document.addEventListener("click", function (event) {
    var langBtn = event.target.closest("[data-lang-btn]");
    if (langBtn) {
      applyLang(langBtn.getAttribute("data-lang-btn") === "uz" ? "uz" : "ru");
      return;
    }
    var filterBtn = event.target.closest("[data-feed-filter]");
    if (filterBtn) {
      var cat = filterBtn.getAttribute("data-feed-filter");
      var allBtns = document.querySelectorAll("[data-feed-filter]");
      for (var i = 0; i < allBtns.length; i++) {
        allBtns[i].classList.toggle("active", allBtns[i] === filterBtn);
      }
      var cards = document.querySelectorAll("[data-feed-card]");
      for (var k = 0; k < cards.length; k++) {
        var match = cat === "all" || cards[k].getAttribute("data-cat") === cat;
        cards[k].style.display = match ? "" : "none";
      }
    }
  });
})();`;
}

export async function buildSiteZipBundle(
  bundle: TemplateBundle,
): Promise<{ buffer: Buffer; files: string[] }> {
  const zip = new JSZip();
  const assetMap = new Map<string, string>();
  const addedFiles: string[] = [];

  // 1. Копирование всех используемых медиа-файлов в assets/
  const mediaUrls = collectMediaUrls(bundle);
  for (const url of mediaUrls) {
    const filename = assetFilenameFromUrl(url);
    if (!filename) continue;
    if (url.startsWith("/api/media/file/")) {
      const result = readUploadedMedia(filename);
      if (result) {
        zip.file(`assets/${filename}`, result.buffer);
        assetMap.set(url, filename);
        addedFiles.push(`assets/${filename}`);
      }
    } else if (url.startsWith("/builtin/")) {
      const fullPath = path.join(BUILTIN_DIR, filename);
      if (fs.existsSync(fullPath)) {
        zip.file(`assets/${filename}`, fs.readFileSync(fullPath));
        assetMap.set(url, filename);
        addedFiles.push(`assets/${filename}`);
      }
    }
  }

  // 2. Генерация styles.css (база + ползунки/@media + Tailwind и адаптация Chrome-блоков)
  const chromeCssParts: string[] = [];
  for (const page of bundle.project.pages) {
    for (const block of page.blocks) {
      if (block.type === "chrome" && block.chromeMeta) {
        const scopeId = `sc-chrome-${block.id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
        const selector = `[data-chrome-scope="${scopeId}"]`;
        chromeCssParts.push(compileTailwindClasses(block.chromeMeta.rawHtml, selector));
        if (block.chromeMeta.adaptToPalette) {
          chromeCssParts.push(buildPaletteAdaptationCss(selector, bundle.project.brand));
        }
      }
    }
  }

  const fullCss = [
    buildBaseStyles(bundle.project),
    generateProjectCss(bundle.project.pages, bundle.project.brand),
    ...chromeCssParts,
  ]
    .filter(Boolean)
    .join("\n\n");

  zip.file("styles.css", fullCss);
  addedFiles.push("styles.css");

  // 3. Генерация app.js
  zip.file("app.js", buildAppJs());
  addedFiles.push("app.js");

  // 4. Генерация HTML-страниц
  for (const page of bundle.project.pages as SitePage[]) {
    const hasNavbar = page.blocks.some((b) => b.type === "navbar" && !b.hidden);
    const bodyHtml = page.blocks
      .map((blk) => renderBlockHtml(blk, bundle.categories, bundle.items, assetMap, ""))
      .join("\n");
    const html = buildPageShell(bundle.project, page.title, page.slug, bodyHtml, "", hasNavbar);
    const file = `${page.slug}.html`;
    zip.file(file, html);
    addedFiles.unshift(file);
  }

  // 5. Генерация страниц записей Мини-CMS: items/<slug>.html
  for (const item of bundle.items) {
    const cat = bundle.categories.find((c) => c.id === item.categoryId);
    const imgUrl = rewriteAssetPath(item.image, assetMap, "../");
    const detailHtml = `<article class="sc-item-detail">
      <a class="sc-back" href="../index.html" data-i18n-ru="← Назад на главную" data-i18n-uz="← Bosh sahifaga qaytish">← Назад на главную</a>
      <div class="sc-feed-meta">
        <span ${cat ? i18nAttrs(cat.name.ru, cat.name.uz) : ""}>${escapeHtml(cat?.name.ru ?? "")}</span>
        <time>${escapeHtml(item.publishedAt)}</time>
      </div>
      <h1 class="sc-heading" ${i18nAttrs(item.title.ru, item.title.uz)}>${escapeHtml(item.title.ru)}</h1>
      ${
        item.kind === "product" && typeof item.priceUzs === "number"
          ? `<div class="sc-price">${escapeHtml(formatUzs(item.priceUzs))}</div>`
          : ""
      }
      ${
        imgUrl
          ? `<img class="sc-card" src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title.ru)}" width="960" height="640" />`
          : ""
      }
      <p class="sc-lead" ${i18nAttrs(item.excerpt.ru, item.excerpt.uz)}>${escapeHtml(item.excerpt.ru)}</p>
      <div ${i18nAttrs(item.body.ru, item.body.uz)}>${escapeHtml(item.body.ru)}</div>
    </article>`;
    const file = `items/${item.slug}.html`;
    zip.file(file, buildPageShell(bundle.project, item.title, "", detailHtml, "../"));
    addedFiles.push(file);
  }

  const buffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  return { buffer, files: addedFiles };
}

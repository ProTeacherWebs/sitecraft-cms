"use client";

import React, { useState } from "react";
import { BUILTIN_IMAGES, formatUzs } from "@/lib/templates";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import type { CmsCategory, CmsItem, Locale, SiteProject, StudioSection } from "@/types/sitecraft";

interface SectionOverviewProps {
  section: Exclude<StudioSection, "editor">;
  locale: Locale;
  project: SiteProject;
  categories: CmsCategory[];
  items: CmsItem[];
}

export function SectionOverview({
  section,
  locale,
  project,
  categories,
  items,
}: SectionOverviewProps) {
  const t = STUDIO_COPY[locale];
  const [catFilter, setCatFilter] = useState<string>("all");

  if (section === "cms") {
    const visibleItems =
      catFilter === "all" ? items : items.filter((i) => i.categoryId === catFilter);

    return (
      <main className="flex-1 min-w-0 min-h-0 overflow-y-auto studio-scroll bg-[var(--studio-bg)] p-6">
        <div className="max-w-[1120px] mx-auto space-y-5">
          <div className="space-y-1">
            <h1
              className="text-[22px] font-bold text-[var(--studio-ink)]"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              {project.siteKind === "products"
                ? t.cmsPreview.titleProducts
                : t.cmsPreview.titleArticles}
            </h1>
            <p className="text-[13px] text-[var(--studio-ink-muted)] max-w-[72ch]">
              {t.cmsPreview.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCatFilter("all")}
              className={`h-8 px-3 rounded-[4px] border text-[12px] font-bold ${
                catFilter === "all"
                  ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                  : "bg-[var(--studio-panel)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
              }`}
            >
              {t.cmsPreview.allCategories} ({items.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCatFilter(cat.id)}
                className={`h-8 px-3 rounded-[4px] border text-[12px] font-bold ${
                  catFilter === cat.id
                    ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                    : "bg-[var(--studio-panel)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                }`}
              >
                {cat.name[locale] || cat.name.ru}
              </button>
            ))}
          </div>

          <div className="border border-[var(--studio-border)] rounded-[6px] overflow-x-auto bg-[var(--studio-panel)]">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="h-[38px] border-b border-[var(--studio-border)] text-left text-[11px] uppercase tracking-[0.04em] text-[var(--studio-ink-muted)] bg-[var(--studio-bg)]">
                  <th className="px-3 font-bold">{t.cmsPreview.colTitle}</th>
                  <th className="px-3 font-bold">{t.cmsPreview.colCategory}</th>
                  {project.siteKind === "products" && (
                    <th className="px-3 font-bold text-right">{t.cmsPreview.colPrice}</th>
                  )}
                  <th className="px-3 font-bold">{t.cmsPreview.colDate}</th>
                  <th className="px-3 font-bold text-right">{t.cmsPreview.colStatus}</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-[var(--studio-ink-muted)]">
                      {t.cmsPreview.empty}
                    </td>
                  </tr>
                ) : (
                  visibleItems.map((item) => {
                    const cat = categories.find((c) => c.id === item.categoryId);
                    const ruOk = Boolean(item.title.ru?.trim());
                    const uzOk = Boolean(item.title.uz?.trim());
                    return (
                      <tr
                        key={item.id}
                        className="h-[42px] border-b last:border-b-0 border-[var(--studio-border)] hover:bg-[var(--studio-surface)]"
                      >
                        <td className="px-3 font-bold text-[var(--studio-ink)]">
                          {item.title[locale] || item.title.ru}
                        </td>
                        <td className="px-3 text-[var(--studio-ink-muted)]">
                          {cat ? cat.name[locale] || cat.name.ru : ""}
                        </td>
                        {project.siteKind === "products" && (
                          <td className="px-3 text-right font-mono tabular-nums text-[var(--studio-ink)]">
                            {typeof item.priceUzs === "number" ? formatUzs(item.priceUzs) : ""}
                          </td>
                        )}
                        <td className="px-3 font-mono text-[12px] tabular-nums text-[var(--studio-ink-muted)]">
                          {item.publishedAt}
                        </td>
                        <td className="px-3 text-right font-mono text-[11px] space-x-2">
                          <span className={ruOk ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"}>
                            RU{ruOk ? "✓" : "!"}
                          </span>
                          <span className={uzOk ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"}>
                            UZ{uzOk ? "✓" : "!"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    );
  }

  if (section === "media") {
    return (
      <main className="flex-1 min-w-0 min-h-0 overflow-y-auto studio-scroll bg-[var(--studio-bg)] p-6">
        <div className="max-w-[1040px] mx-auto space-y-5">
          <div className="space-y-1">
            <h1
              className="text-[22px] font-bold text-[var(--studio-ink)]"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              {t.mediaPreview.title}
            </h1>
            <p className="text-[13px] text-[var(--studio-ink-muted)] max-w-[70ch]">
              {t.mediaPreview.subtitle}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BUILTIN_IMAGES.map((img) => (
              <figure
                key={img.url}
                className="m-0 rounded-[6px] overflow-hidden border border-[var(--studio-border)] bg-[var(--studio-panel)]"
              >
                <img
                  src={img.url}
                  alt={img.label[locale]}
                  width={960}
                  height={640}
                  className="w-full aspect-[3/2] object-cover block"
                />
                <figcaption className="px-3 py-2 flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-bold text-[var(--studio-ink)]">{img.label[locale]}</span>
                  <span className="font-mono text-[10px] text-[var(--studio-ink-dim)]">SVG</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </main>
    );
  }

  const totalBlocks = project.pages.reduce((sum, p) => sum + p.blocks.length, 0);
  const allUzOk = project.pages.every((p) =>
    p.blocks.every((b) => Object.keys(b.content.ru).every((k) => Boolean(b.content.uz[k]?.trim()))),
  );

  const plannedFiles = [
    ...project.pages.map((p) => `${p.slug}.html`),
    ...items.map((i) => `items/${i.slug}.html`),
    "styles.css",
    "app.js",
    "assets/...",
  ];

  return (
    <main className="flex-1 min-w-0 min-h-0 overflow-y-auto studio-scroll bg-[var(--studio-bg)] p-6">
      <div className="max-w-[760px] mx-auto space-y-5">
        <div className="space-y-1">
          <h1
            className="text-[22px] font-bold text-[var(--studio-ink)]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            {t.exportPreview.title}
          </h1>
          <p className="text-[13px] text-[var(--studio-ink-muted)]">{t.exportPreview.subtitle}</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-panel)]">
            <div className="text-[11px] text-[var(--studio-ink-muted)]">{t.exportPreview.pagesCount}</div>
            <div className="font-mono text-[24px] font-semibold tabular-nums text-[var(--studio-ink)]">
              {project.pages.length}
            </div>
          </div>
          <div className="p-4 rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-panel)]">
            <div className="text-[11px] text-[var(--studio-ink-muted)]">{t.exportPreview.blocksCount}</div>
            <div className="font-mono text-[24px] font-semibold tabular-nums text-[var(--studio-ink)]">
              {totalBlocks}
            </div>
          </div>
          <div className="p-4 rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-panel)]">
            <div className="text-[11px] text-[var(--studio-ink-muted)]">{t.exportPreview.itemsCount}</div>
            <div className="font-mono text-[24px] font-semibold tabular-nums text-[var(--studio-ink)]">
              {items.length}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-panel)] flex items-center justify-between">
          <span className="text-[13px] font-bold text-[var(--studio-ink)]">
            {allUzOk ? t.exportPreview.localeReady : t.exportPreview.localeMissing}
          </span>
          <span
            className={`font-mono text-[12px] font-semibold ${
              allUzOk ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"
            }`}
          >
            {allUzOk ? "RU ✓ / UZ ✓" : "RU ✓ / UZ !"}
          </span>
        </div>

        <div className="rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-panel)] p-4 space-y-2">
          <h2 className="text-[13px] font-bold text-[var(--studio-ink)]">
            {t.exportPreview.fileListTitle}
          </h2>
          <ul className="space-y-1 font-mono text-[12px] text-[var(--studio-ink-muted)]">
            {plannedFiles.map((file) => (
              <li key={file}>{file}</li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import type { CmsCategory, CmsItem, Locale, SiteProject } from "@/types/sitecraft";
import { IconExport } from "@/components/icons/StudioIcons";

interface ExportModalProps {
  open: boolean;
  locale: Locale;
  project: SiteProject;
  categories: CmsCategory[];
  items: CmsItem[];
  onClose: () => void;
}

function collectPlannedFiles(project: SiteProject, items: CmsItem[]): string[] {
  const assets = new Set<string>();
  const add = (url?: string) => {
    if (!url) return;
    if (url.startsWith("/api/media/file/")) {
      assets.add(`assets/${decodeURIComponent(url.slice("/api/media/file/".length))}`);
    } else if (url.startsWith("/builtin/")) {
      assets.add(`assets/${decodeURIComponent(url.slice("/builtin/".length))}`);
    }
  };
  for (const page of project.pages) {
    for (const blk of page.blocks) {
      add(blk.media?.image);
      add(blk.design.backgroundImage);
    }
  }
  for (const item of items) add(item.image);

  return [
    ...project.pages.map((p) => `${p.slug}.html`),
    ...items.map((i) => `items/${i.slug}.html`),
    "styles.css",
    "app.js",
    ...Array.from(assets),
  ];
}

export async function triggerZipDownload(
  project: SiteProject,
  categories: CmsCategory[],
  items: CmsItem[],
): Promise<void> {
  const res = await fetch("/api/export/zip", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project, categories, items }),
  });
  if (!res.ok) {
    throw new Error("export failed");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sitecraft-${project.templateId || "site"}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportModal({
  open,
  locale,
  project,
  categories,
  items,
  onClose,
}: ExportModalProps) {
  const t = STUDIO_COPY[locale].exportPreview;
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const plannedFiles = useMemo(() => collectPlannedFiles(project, items), [project, items]);

  if (!open) return null;

  const totalBlocks = project.pages.reduce((sum, p) => sum + p.blocks.length, 0);
  const missingUzBlocks = project.pages.reduce(
    (sum, p) =>
      sum +
      p.blocks.filter((b) =>
        Object.keys(b.content.ru).some((k) => b.content.ru[k]?.trim() && !b.content.uz[k]?.trim()),
      ).length,
    0,
  );
  const missingUzItems = items.filter(
    (i) => i.title.ru?.trim() && !i.title.uz?.trim(),
  ).length;
  const allReady = missingUzBlocks === 0 && missingUzItems === 0;

  const handleDownload = async () => {
    setBusy(true);
    setStatus(null);
    try {
      await triggerZipDownload(project, categories, items);
      setStatus({ tone: "ok", text: t.downloadedOk });
    } catch {
      setStatus({ tone: "error", text: t.downloadError });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      data-testid="export-modal"
    >
      <div
        className="w-full max-w-[620px] max-h-[88vh] rounded-[6px] border border-[var(--studio-border-strong)] bg-[var(--studio-panel)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[52px] shrink-0 px-4 border-b border-[var(--studio-border)] bg-[var(--studio-bg)] flex items-center justify-between">
          <h2
            className="text-[15px] font-bold text-[var(--studio-ink)]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            {t.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-7 px-2.5 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[11px] font-bold text-[var(--studio-ink)]"
          >
            {t.close}
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto studio-scroll p-4 space-y-4">
          <p className="text-[12px] text-[var(--studio-ink-muted)] leading-relaxed">
            {t.subtitle}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-[4px] border border-[var(--studio-border)] bg-[var(--studio-bg)]">
              <div className="text-[11px] text-[var(--studio-ink-muted)]">{t.pagesCount}</div>
              <div className="font-mono text-[22px] font-semibold tabular-nums text-[var(--studio-ink)]">
                {project.pages.length}
              </div>
            </div>
            <div className="p-3 rounded-[4px] border border-[var(--studio-border)] bg-[var(--studio-bg)]">
              <div className="text-[11px] text-[var(--studio-ink-muted)]">{t.blocksCount}</div>
              <div className="font-mono text-[22px] font-semibold tabular-nums text-[var(--studio-ink)]">
                {totalBlocks}
              </div>
            </div>
            <div className="p-3 rounded-[4px] border border-[var(--studio-border)] bg-[var(--studio-bg)]">
              <div className="text-[11px] text-[var(--studio-ink-muted)]">{t.itemsCount}</div>
              <div className="font-mono text-[22px] font-semibold tabular-nums text-[var(--studio-ink)]">
                {items.length}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-[4px] border border-[var(--studio-border)] bg-[var(--studio-bg)] flex items-center justify-between gap-2 text-[12px]">
            <span className="font-bold text-[var(--studio-ink)]">
              {allReady ? t.localeReady : t.localeMissing}
            </span>
            <span
              className={`font-mono font-semibold ${
                allReady ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"
              }`}
            >
              {allReady ? "RU ✓ / UZ ✓" : `RU ✓ / UZ ! (${missingUzBlocks + missingUzItems})`}
            </span>
          </div>

          <div className="rounded-[4px] border border-[var(--studio-border)] bg-[var(--studio-bg)] p-3 space-y-2">
            <div className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              {t.fileListTitle} ({plannedFiles.length})
            </div>
            <ul className="max-h-[200px] overflow-y-auto studio-scroll space-y-1 font-mono text-[11px] text-[var(--studio-ink)]">
              {plannedFiles.map((file) => (
                <li key={file}>{file}</li>
              ))}
            </ul>
          </div>

          {status && (
            <div
              className={`rounded-[4px] px-3 py-2 text-[12px] border ${
                status.tone === "ok"
                  ? "border-[#3b9b6d55] bg-[#3b9b6d18] text-[var(--studio-ok)]"
                  : "border-[#dc4c4655] bg-[#dc4c4618] text-[var(--studio-danger)]"
              }`}
            >
              {status.text}
            </div>
          )}
        </div>

        <div className="h-[56px] shrink-0 px-4 border-t border-[var(--studio-border)] bg-[var(--studio-bg)] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-3 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[12px] font-bold text-[var(--studio-ink)]"
          >
            {t.close}
          </button>
          <button
            type="button"
            data-testid="btn-download-zip"
            disabled={busy}
            onClick={() => void handleDownload()}
            className="h-8 px-4 rounded-[4px] bg-[var(--studio-accent)] hover:bg-[var(--studio-accent-hover)] disabled:opacity-50 text-[var(--studio-accent-ink)] text-[12px] font-bold flex items-center gap-1.5"
          >
            <IconExport className="w-3.5 h-3.5" />
            <span>{busy ? t.downloading : t.downloadBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

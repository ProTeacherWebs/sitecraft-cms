"use client";

import React from "react";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import type { Breakpoint, Locale, SitePage, TemplateId } from "@/types/sitecraft";
import {
  IconDesktop,
  IconExport,
  IconMobile,
  IconPlus,
  IconRedo,
  IconTablet,
  IconUndo,
} from "@/components/icons/StudioIcons";

interface TopBarProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  templateId: TemplateId;
  onTemplateChange: (templateId: TemplateId) => void;
  pages: SitePage[];
  activePageId: string;
  onPageChange: (pageId: string) => void;
  onAddPage: () => void;
  breakpoint: Breakpoint;
  onBreakpointChange: (bp: Breakpoint) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onOpenExport: () => void;
  ruComplete: boolean;
  uzComplete: boolean;
  syncState?: "idle" | "saving" | "saved" | "error";
}

export function TopBar({
  locale,
  onLocaleChange,
  templateId,
  onTemplateChange,
  pages,
  activePageId,
  onPageChange,
  onAddPage,
  breakpoint,
  onBreakpointChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onOpenExport,
  ruComplete,
  uzComplete,
  syncState = "idle",
}: TopBarProps) {
  const t = STUDIO_COPY[locale];

  return (
    <header className="h-[52px] shrink-0 bg-[var(--studio-panel)] border-b border-[var(--studio-border)] px-3 flex items-center justify-between gap-2 select-none z-20">
      {/* Левая группа: бренд, шаблон, страницы */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center gap-2 pr-2.5 border-r border-[var(--studio-border)] shrink-0">
          <span
            aria-hidden="true"
            className="w-6 h-6 bg-[var(--studio-accent)] text-[var(--studio-accent-ink)] rounded-[4px] grid place-items-center font-mono text-[11px] font-semibold tracking-tight"
          >
            SC
          </span>
          <span
            className="text-[14px] font-bold tracking-tight text-[var(--studio-ink)] hidden sm:inline"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            {t.appName}
          </span>
        </div>

        <label htmlFor="template-select" className="sr-only">
          {t.templateLabel}
        </label>
        <select
          id="template-select"
          data-testid="template-select"
          value={templateId}
          onChange={(e) => onTemplateChange(e.target.value as TemplateId)}
          className="h-8 bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] border border-[var(--studio-border-strong)] rounded-[4px] px-2.5 text-[12px] text-[var(--studio-ink)] max-w-[205px] truncate"
        >
          <option value="shop">{t.templates.shop}</option>
          <option value="news">{t.templates.news}</option>
          <option value="business">{t.templates.business}</option>
          <option value="corporate">{t.templates.corporate}</option>
        </select>

        <div className="hidden xl:flex items-center gap-1 pl-1">
          {pages.map((page) => {
            const active = page.id === activePageId;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => onPageChange(page.id)}
                className={`h-8 px-2.5 rounded-[4px] text-[12px] border transition-colors ${
                  active
                    ? "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink)] font-bold"
                    : "border-transparent text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)] hover:bg-[var(--studio-surface)]"
                }`}
              >
                {page.title[locale] || page.title.ru}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onAddPage}
            aria-label={t.addPage}
            title={t.addPage}
            className="h-8 w-8 rounded-[4px] grid place-items-center text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)] hover:bg-[var(--studio-surface)] border border-transparent hover:border-[var(--studio-border)]"
          >
            <IconPlus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Центр: переключатель брейкпоинтов */}
      <div
        role="tablist"
        aria-label="Breakpoints"
        className="flex items-center bg-[var(--studio-bg)] border border-[var(--studio-border)] rounded-[4px] p-0.5 shrink-0"
      >
        {(
          [
            { id: "desktop", label: "1280", title: t.breakpoints.desktop, Icon: IconDesktop },
            { id: "tablet", label: "768", title: t.breakpoints.tablet, Icon: IconTablet },
            { id: "mobile", label: "390", title: t.breakpoints.mobile, Icon: IconMobile },
          ] as const
        ).map(({ id, label, title, Icon }) => {
          const active = breakpoint === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`bp-${id}`}
              title={`${title} (${label}px)`}
              onClick={() => onBreakpointChange(id)}
              className={`h-7 px-2.5 rounded-[3px] flex items-center gap-1.5 text-[11px] font-mono tabular-nums transition-colors ${
                active
                  ? "bg-[var(--studio-surface)] text-[var(--studio-ink)] border border-[var(--studio-border-strong)]"
                  : "text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)] border border-transparent"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Правая группа: статус БД, язык RU/UZ, Undo/Redo, Экспорт */}
      <div className="flex items-center gap-2 shrink-0">
        {syncState !== "idle" && (
          <span
            data-testid="sync-status"
            className={`hidden lg:inline-block font-mono text-[10px] px-2 py-0.5 rounded-[3px] border ${
              syncState === "error"
                ? "text-[var(--studio-danger)] border-[#dc4c4655] bg-[#dc4c4618]"
                : syncState === "saving"
                  ? "text-[var(--studio-warn)] border-[#d98a2b44] bg-[#d98a2b14]"
                  : "text-[var(--studio-ok)] border-[#3b9b6d44] bg-[#3b9b6d14]"
            }`}
          >
            {t.syncStatus[syncState]}
          </span>
        )}
        <div
          className="flex items-center bg-[var(--studio-bg)] border border-[var(--studio-border)] rounded-[4px] p-0.5"
          role="group"
          aria-label="Language"
        >
          <button
            type="button"
            data-testid="locale-ru"
            onClick={() => onLocaleChange("ru")}
            className={`h-7 px-2 rounded-[3px] text-[11px] font-mono flex items-center gap-1 ${
              locale === "ru"
                ? "bg-[var(--studio-surface)] text-[var(--studio-ink)] font-semibold"
                : "text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
            }`}
          >
            <span>RU</span>
            <span className={ruComplete ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"}>
              {ruComplete ? "✓" : "!"}
            </span>
          </button>
          <button
            type="button"
            data-testid="locale-uz"
            onClick={() => onLocaleChange("uz")}
            className={`h-7 px-2 rounded-[3px] text-[11px] font-mono flex items-center gap-1 ${
              locale === "uz"
                ? "bg-[var(--studio-surface)] text-[var(--studio-ink)] font-semibold"
                : "text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
            }`}
          >
            <span>UZ</span>
            <span className={uzComplete ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"}>
              {uzComplete ? "✓" : "!"}
            </span>
          </button>
        </div>

        <div className="flex items-center border border-[var(--studio-border)] rounded-[4px] bg-[var(--studio-bg)] p-0.5">
          <button
            type="button"
            data-testid="btn-undo"
            disabled={!canUndo}
            onClick={onUndo}
            title={t.undo}
            aria-label={t.undo}
            className="h-7 w-7 rounded-[3px] grid place-items-center text-[var(--studio-ink)] hover:bg-[var(--studio-surface)] disabled:opacity-35"
          >
            <IconUndo className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-testid="btn-redo"
            disabled={!canRedo}
            onClick={onRedo}
            title={t.redo}
            aria-label={t.redo}
            className="h-7 w-7 rounded-[3px] grid place-items-center text-[var(--studio-ink)] hover:bg-[var(--studio-surface)] disabled:opacity-35"
          >
            <IconRedo className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          data-testid="btn-open-export"
          onClick={onOpenExport}
          className="h-8 px-3 rounded-[4px] bg-[var(--studio-accent)] hover:bg-[var(--studio-accent-hover)] text-[var(--studio-accent-ink)] text-[12px] font-bold flex items-center gap-1.5 transition-colors"
        >
          <IconExport className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.exportZip}</span>
        </button>
      </div>
    </header>
  );
}

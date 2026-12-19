"use client";

import React, { useState } from "react";
import { countDesignOverrides, resolveBlockDesign } from "@/lib/templates";
import {
  RADIUS_PRESETS,
  SPACING_PRESETS,
  SURFACE_THEME_OPTIONS,
  buildGradientCss,
  getSurfaceThemePatch,
} from "@/lib/style-generator";
import { FIELD_LABELS, STUDIO_COPY } from "@/lib/studio-i18n";
import { ImageUploader } from "@/components/studio/ImageUploader";
import type {
  BlockDesignBase,
  BlockInstance,
  Breakpoint,
  InspectorTab,
  Locale,
  RadiusPreset,
  ShadowPreset,
  SiteBrand,
  SpacingHighlight,
} from "@/types/sitecraft";
import { IconChevronDown, IconDesktop, IconMobile, IconTablet } from "@/components/icons/StudioIcons";

interface RightInspectorProps {
  locale: Locale;
  breakpoint: Breakpoint;
  onBreakpointChange: (bp: Breakpoint) => void;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  brand: SiteBrand;
  block: BlockInstance | null;
  onFieldChange: (field: string, value: string) => void;
  onMediaChange: (url: string) => void;
  onDesignChange: <K extends keyof BlockDesignBase>(key: K, value: BlockDesignBase[K]) => void;
  onDesignBatchChange: (patch: Partial<BlockDesignBase>) => void;
  onClearDesignOverride: (key: keyof BlockDesignBase) => void;
  onResetDesign: () => void;
  onSpacingHighlightChange: (field: SpacingHighlight) => void;
  onToggleAdaptPalette: (enabled: boolean) => void;
  onOpenBlockPrompt?: () => void;
  aiBusy: boolean;
  aiStatus: { tone: "ok" | "error"; text: string } | null;
  onAiTranslateBlock: () => void;
  onAiTranslatePage: () => void;
}

function OverrideDot({
  active,
  title,
  onClick,
}: {
  active?: boolean;
  title: string;
  onClick?: () => void;
}) {
  if (!active) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      title={title}
      aria-label={title}
      className="w-2.5 h-2.5 rounded-full bg-[var(--studio-accent)] hover:scale-125 transition-transform shrink-0"
    />
  );
}

function ScrubberField({
  label,
  testId,
  value,
  min,
  max,
  step = 1,
  unit = "",
  overridden,
  clearTitle,
  onClearOverride,
  onChange,
  onActiveChange,
}: {
  label: string;
  testId?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  overridden?: boolean;
  clearTitle: string;
  onClearOverride?: () => void;
  onChange: (next: number) => void;
  onActiveChange?: (active: boolean) => void;
}) {
  const clamp = (raw: number) => {
    if (Number.isNaN(raw)) return value;
    return Math.min(max, Math.max(min, raw));
  };

  return (
    <div
      className="space-y-1"
      onMouseEnter={() => onActiveChange?.(true)}
      onMouseLeave={() => onActiveChange?.(false)}
    >
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[var(--studio-ink-muted)] flex items-center gap-1.5 min-w-0">
          <span className="truncate">{label}</span>
          <OverrideDot active={overridden} title={clearTitle} onClick={onClearOverride} />
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <input
            type="number"
            data-testid={testId ? `${testId}-num` : undefined}
            aria-label={label}
            min={min}
            max={max}
            step={step}
            value={value}
            onFocus={() => onActiveChange?.(true)}
            onBlur={() => onActiveChange?.(false)}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
            className="w-[54px] h-6 rounded-[3px] bg-[var(--studio-surface)] border border-[var(--studio-border-strong)] px-1.5 text-right font-mono text-[11px] tabular-nums text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
          />
          {unit && (
            <span className="text-[10px] font-mono text-[var(--studio-ink-dim)] w-[16px]">
              {unit}
            </span>
          )}
        </div>
      </div>
      <input
        type="range"
        data-testid={testId}
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={() => {
          onActiveChange?.(true);
          window.addEventListener("pointerup", () => onActiveChange?.(false), { once: true });
        }}
        onBlur={() => onActiveChange?.(false)}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
        className="studio-range"
      />
    </div>
  );
}

function ColorRow({
  label,
  value,
  swatches,
  overridden,
  clearTitle,
  onClearOverride,
  onChange,
}: {
  label: string;
  value: string;
  swatches?: string[];
  overridden?: boolean;
  clearTitle: string;
  onClearOverride?: () => void;
  onChange: (hex: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
          {label}
          <OverrideDot active={overridden} title={clearTitle} onClick={onClearOverride} />
        </span>
        <div className="flex items-center gap-1.5">
          <input
            type="color"
            aria-label={label}
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#181715"}
            onChange={(e) => onChange(e.target.value)}
            className="w-6 h-6 rounded-[3px] border border-[var(--studio-border-strong)] bg-transparent p-0"
          />
          <input
            type="text"
            aria-label={`${label} hex`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-[70px] h-6 rounded-[3px] bg-[var(--studio-surface)] border border-[var(--studio-border-strong)] px-1.5 font-mono text-[11px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
          />
        </div>
      </div>
      {swatches && swatches.length > 0 && (
        <div className="flex items-center gap-1.5">
          {swatches.map((hex) => (
            <button
              key={hex}
              type="button"
              title={hex}
              aria-label={`${label}: ${hex}`}
              onClick={() => onChange(hex)}
              className={`w-5 h-5 rounded-[3px] border ${
                value.toLowerCase() === hex.toLowerCase()
                  ? "border-[var(--studio-accent)] ring-1 ring-[var(--studio-accent)]"
                  : "border-[var(--studio-border-strong)]"
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RadiusSelector({
  label,
  value,
  testIdPrefix,
  overridden,
  clearTitle,
  onClearOverride,
  onChange,
}: {
  label: string;
  value: RadiusPreset;
  testIdPrefix?: string;
  overridden?: boolean;
  clearTitle: string;
  onClearOverride?: () => void;
  onChange: (next: RadiusPreset) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
        {label}
        <OverrideDot active={overridden} title={clearTitle} onClick={onClearOverride} />
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {RADIUS_PRESETS.map((r) => (
          <button
            key={r}
            type="button"
            data-testid={testIdPrefix ? `${testIdPrefix}-${r}` : undefined}
            onClick={() => onChange(r)}
            className={`h-6 rounded-[3px] border text-[10px] font-mono tabular-nums ${
              value === r
                ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)] font-semibold"
                : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
            }`}
          >
            {r === 9999 ? "Pill" : r}
          </button>
        ))}
      </div>
    </div>
  );
}

function Accordion({
  title,
  defaultOpen = false,
  hasOverride = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  hasOverride?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border border-[var(--studio-border)] rounded-[6px] bg-[var(--studio-bg)] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full h-9 px-3 flex items-center justify-between text-[12px] font-bold text-[var(--studio-ink)] hover:bg-[var(--studio-surface)] transition-colors"
      >
        <span className="flex items-center gap-1.5">
          {title}
          {hasOverride && <span className="w-1.5 h-1.5 rounded-full bg-[var(--studio-accent)]" />}
        </span>
        <IconChevronDown
          className={`w-3.5 h-3.5 text-[var(--studio-ink-muted)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="p-3 pt-2.5 border-t border-[var(--studio-border)] space-y-3">{children}</div>
      )}
    </section>
  );
}

export function RightInspector({
  locale,
  breakpoint,
  onBreakpointChange,
  activeTab,
  onTabChange,
  brand,
  block,
  onFieldChange,
  onMediaChange,
  onDesignChange,
  onDesignBatchChange,
  onClearDesignOverride,
  onResetDesign,
  onSpacingHighlightChange,
  onToggleAdaptPalette,
  onOpenBlockPrompt,
  aiBusy,
  aiStatus,
  onAiTranslateBlock,
  onAiTranslatePage,
}: RightInspectorProps) {
  const t = STUDIO_COPY[locale];

  const isOverridden = (key: keyof BlockDesignBase) => {
    if (!block || breakpoint === "desktop") return false;
    return block.design.responsive?.[breakpoint]?.[key] !== undefined;
  };

  const d = block ? resolveBlockDesign(block.design, breakpoint) : null;
  const overrideCount = block ? countDesignOverrides(block.design, breakpoint) : 0;
  const swatches = Array.from(
    new Set([brand.primary, brand.accent, brand.surface, brand.ink, "#ffffff", "#181715"]),
  );

  return (
    <aside className="w-[320px] shrink-0 bg-[var(--studio-panel)] border-l border-[var(--studio-border)] flex flex-col min-h-0">
      {/* Шапка инспектора: вкладки + мини-переключатель брейкпоинтов */}
      <div className="h-[42px] shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-bg)] px-2 flex items-center justify-between gap-2">
        <div role="tablist" className="flex items-center h-full">
          {(
            [
              { id: "content", label: t.inspectorTabs.content },
              { id: "design", label: t.inspectorTabs.design },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`inspector-tab-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`h-full px-3 text-[12px] font-bold border-b-2 transition-colors ${
                  active
                    ? "border-[var(--studio-accent)] text-[var(--studio-ink)] bg-[var(--studio-panel)]"
                    : "border-transparent text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-0.5 bg-[var(--studio-panel)] border border-[var(--studio-border)] rounded-[4px] p-0.5">
          {(
            [
              { id: "desktop", Icon: IconDesktop, title: "Desktop" },
              { id: "tablet", Icon: IconTablet, title: "Tablet" },
              { id: "mobile", Icon: IconMobile, title: "Mobile" },
            ] as const
          ).map(({ id, Icon, title }) => (
            <button
              key={id}
              type="button"
              data-testid={`inspector-bp-${id}`}
              title={title}
              aria-label={title}
              onClick={() => onBreakpointChange(id)}
              className={`w-6 h-6 rounded-[3px] grid place-items-center ${
                breakpoint === id
                  ? "bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                  : "text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              }`}
            >
              <Icon className="w-3 h-3" />
            </button>
          ))}
        </div>
      </div>

      {/* Тело инспектора с независимым скроллом */}
      <div
        data-testid="inspector-scroll"
        className="flex-1 min-h-0 overflow-y-auto studio-scroll p-3 space-y-3"
      >
        {!block || !d ? (
          <div className="rounded-[6px] border border-dashed border-[var(--studio-border-strong)] p-5 text-center space-y-1.5">
            <p className="text-[13px] font-bold text-[var(--studio-ink)]">{t.inspector.noSelection}</p>
            <p className="text-[12px] text-[var(--studio-ink-muted)]">{t.inspector.noSelectionHint}</p>
          </div>
        ) : activeTab === "content" ? (
          <>
            <div className="flex items-center justify-between text-[11px] pb-1 border-b border-[var(--studio-border)]">
              <span className="font-bold text-[var(--studio-ink)] truncate">
                {block.label[locale] || block.label.ru}
              </span>
              <span className="font-mono text-[var(--studio-ink-dim)] uppercase">{locale}</span>
            </div>

            <div className="rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-bg)] p-2 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="btn-ai-translate-block"
                  disabled={aiBusy}
                  onClick={onAiTranslateBlock}
                  className="flex-1 h-7 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:border-[var(--studio-accent)] text-[11px] font-bold text-[var(--studio-ink)] disabled:opacity-45"
                >
                  {aiBusy
                    ? t.ai.busy
                    : `${t.ai.translateBlock} (${locale === "ru" ? "RU→UZ" : "UZ→RU"})`}
                </button>
                <button
                  type="button"
                  data-testid="btn-ai-translate-page"
                  disabled={aiBusy}
                  onClick={onAiTranslatePage}
                  className="h-7 px-2.5 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-panel)] hover:bg-[var(--studio-surface-hover)] text-[10px] font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)] disabled:opacity-45"
                >
                  {t.ai.translatePage}
                </button>
              </div>
              {aiStatus && (
                <p
                  className={`text-[10px] leading-snug ${
                    aiStatus.tone === "ok"
                      ? "text-[var(--studio-ok)]"
                      : "text-[var(--studio-warn)]"
                  }`}
                >
                  {aiStatus.text}
                </p>
              )}
            </div>

            {block.type === "chrome" && block.chromeMeta && (
              <div className="rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-bg)] p-2.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-[var(--studio-ink-dim)] truncate">
                    {block.chromeMeta.sourceUrl || block.chromeMeta.category}
                  </span>
                  {onOpenBlockPrompt && (
                    <button
                      type="button"
                      onClick={onOpenBlockPrompt}
                      className="px-2 h-6 rounded-[3px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] text-[10px] font-bold text-[var(--studio-ink)] shrink-0"
                    >
                      {t.chrome.designPrompt}
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[var(--studio-ink)]">
                      {t.chrome.adaptPalette}
                    </div>
                    <div className="text-[10px] text-[var(--studio-ink-dim)] leading-snug">
                      {t.chrome.adaptPaletteHint}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label={t.chrome.adaptPalette}
                    aria-checked={block.chromeMeta.adaptToPalette}
                    data-testid="toggle-adapt-palette"
                    onClick={() => onToggleAdaptPalette(!block.chromeMeta?.adaptToPalette)}
                    className={`relative w-9 h-5 shrink-0 rounded-full border transition-colors ${
                      block.chromeMeta.adaptToPalette
                        ? "bg-[var(--studio-accent)] border-[var(--studio-accent)]"
                        : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)]"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                        block.chromeMeta.adaptToPalette ? "translate-x-[18px]" : "translate-x-[2px]"
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {Object.keys(block.content.ru).map((key) => {
                const meta = FIELD_LABELS[key] ?? { ru: key, uz: key, multiline: false };
                const val = block.content[locale]?.[key] ?? "";
                const ruOk = Boolean(block.content.ru[key]?.trim());
                const uzOk = Boolean(block.content.uz[key]?.trim());

                return (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`field-${block.id}-${key}`}
                        className="text-[11px] font-bold text-[var(--studio-ink-muted)]"
                      >
                        {meta[locale]}
                      </label>
                      <span className="font-mono text-[10px] flex items-center gap-1.5">
                        <span className={ruOk ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"}>
                          RU{ruOk ? "✓" : "!"}
                        </span>
                        <span className={uzOk ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"}>
                          UZ{uzOk ? "✓" : "!"}
                        </span>
                      </span>
                    </div>
                    {meta.multiline ? (
                      <textarea
                        id={`field-${block.id}-${key}`}
                        data-testid={block.type === "chrome" ? `chrome-field-${key}` : undefined}
                        rows={3}
                        value={val}
                        onChange={(e) => onFieldChange(key, e.target.value)}
                        className="w-full rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 py-1.5 text-[12px] text-[var(--studio-ink)] focus:border-[var(--studio-accent)] outline-none resize-y"
                      />
                    ) : (
                      <input
                        id={`field-${block.id}-${key}`}
                        data-testid={block.type === "chrome" ? `chrome-field-${key}` : undefined}
                        type="text"
                        value={val}
                        onChange={(e) => onFieldChange(key, e.target.value)}
                        className="w-full h-8 rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 text-[12px] text-[var(--studio-ink)] focus:border-[var(--studio-accent)] outline-none"
                      />
                    )}
                  </div>
                );
              })}

              {(block.type === "hero" || block.type === "split") && (
                <div className="pt-2 border-t border-[var(--studio-border)]">
                  <ImageUploader
                    locale={locale}
                    value={block.media?.image ?? ""}
                    onChange={onMediaChange}
                    label={t.inspector.mediaUrl}
                    testIdPrefix="hero-media"
                  />
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between bg-[var(--studio-bg)] border border-[var(--studio-border)] rounded-[4px] px-2.5 py-1.5 text-[11px]">
              <span className="text-[var(--studio-ink-muted)]">
                {t.inspector.editingBreakpoint}:{" "}
                <strong className="font-mono text-[var(--studio-ink)] uppercase">{breakpoint}</strong>
              </span>
              {overrideCount > 0 && (
                <span
                  data-testid="inspector-override-count"
                  className="font-mono text-[var(--studio-accent)]"
                >
                  {t.inspector.overrideCount}: {overrideCount}
                </span>
              )}
            </div>

            {/* 1. Макет и размеры */}
            <Accordion
              title={t.inspector.accordions.layout}
              defaultOpen
              hasOverride={
                isOverridden("blockWidthPct") ||
                isOverridden("containerMaxWidth") ||
                isOverridden("minHeight") ||
                isOverridden("horizontalAlign") ||
                isOverridden("verticalAlign") ||
                isOverridden("layoutMode") ||
                isOverridden("columns") ||
                isOverridden("gap")
              }
            >
              <ScrubberField
                label={t.inspector.fields.blockWidthPct}
                testId="design-blockWidthPct"
                value={d.blockWidthPct}
                min={50}
                max={100}
                unit="%"
                overridden={isOverridden("blockWidthPct")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("blockWidthPct")}
                onChange={(v) => onDesignChange("blockWidthPct", v)}
                onActiveChange={(active) =>
                  onSpacingHighlightChange(active ? "blockWidthPct" : null)
                }
              />
              <ScrubberField
                label={t.inspector.fields.containerMaxWidth}
                testId="design-containerMaxWidth"
                value={d.containerMaxWidth}
                min={640}
                max={1440}
                step={20}
                unit="px"
                overridden={isOverridden("containerMaxWidth")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("containerMaxWidth")}
                onChange={(v) => onDesignChange("containerMaxWidth", v)}
                onActiveChange={(active) =>
                  onSpacingHighlightChange(active ? "containerMaxWidth" : null)
                }
              />
              <ScrubberField
                label={t.inspector.fields.minHeight}
                testId="design-minHeight"
                value={d.minHeight}
                min={0}
                max={900}
                step={20}
                unit="px"
                overridden={isOverridden("minHeight")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("minHeight")}
                onChange={(v) => onDesignChange("minHeight", v)}
                onActiveChange={(active) => onSpacingHighlightChange(active ? "minHeight" : null)}
              />

              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                  {t.inspector.fields.horizontalAlign}
                  <OverrideDot
                    active={isOverridden("horizontalAlign")}
                    title={t.inspector.clearOverrideHint}
                    onClick={() => onClearDesignOverride("horizontalAlign")}
                  />
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(["left", "center", "right"] as const).map((al) => (
                    <button
                      key={al}
                      type="button"
                      data-testid={`design-align-${al}`}
                      onClick={() => onDesignChange("horizontalAlign", al)}
                      className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                        d.horizontalAlign === al
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                      }`}
                    >
                      {t.inspector.alignOptions[al]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                  {t.inspector.fields.verticalAlign}
                  <OverrideDot
                    active={isOverridden("verticalAlign")}
                    title={t.inspector.clearOverrideHint}
                    onClick={() => onClearDesignOverride("verticalAlign")}
                  />
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(["start", "center", "end"] as const).map((va) => (
                    <button
                      key={va}
                      type="button"
                      onClick={() => onDesignChange("verticalAlign", va)}
                      className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                        d.verticalAlign === va
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                      }`}
                    >
                      {t.inspector.vAlignOptions[va]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                  {t.inspector.fields.layoutMode}
                  <OverrideDot
                    active={isOverridden("layoutMode")}
                    title={t.inspector.clearOverrideHint}
                    onClick={() => onClearDesignOverride("layoutMode")}
                  />
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(["text-left", "media-left", "stacked"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onDesignChange("layoutMode", mode)}
                      className={`h-7 px-1 rounded-[4px] border text-[10px] font-bold truncate ${
                        d.layoutMode === mode
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                      }`}
                    >
                      {t.inspector.layoutOptions[mode]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                  {t.inspector.displayModeLabel}
                  <OverrideDot
                    active={isOverridden("displayMode")}
                    title={t.inspector.clearOverrideHint}
                    onClick={() => onClearDesignOverride("displayMode")}
                  />
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(["auto", "flex", "grid"] as const).map((dm) => (
                    <button
                      key={dm}
                      type="button"
                      data-testid={`design-display-${dm}`}
                      onClick={() => onDesignChange("displayMode", dm)}
                      className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                        d.displayMode === dm
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                      }`}
                    >
                      {t.inspector.displayOptions[dm]}
                    </button>
                  ))}
                </div>
              </div>

              {d.displayMode === "flex" ? (
                <div className="space-y-2.5 pl-2.5 border-l-2 border-[var(--studio-border-strong)]">
                  <div className="space-y-1">
                    <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                      {t.inspector.flexDirectionLabel}
                      <OverrideDot
                        active={isOverridden("flexDirection")}
                        title={t.inspector.clearOverrideHint}
                        onClick={() => onClearDesignOverride("flexDirection")}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(["row", "column"] as const).map((dir) => (
                        <button
                          key={dir}
                          type="button"
                          data-testid={`design-flex-${dir}`}
                          onClick={() => onDesignChange("flexDirection", dir)}
                          className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                            d.flexDirection === dir
                              ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                              : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                          }`}
                        >
                          {t.inspector.flexDirOptions[dir]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                      {t.inspector.flexWrapLabel}
                      <OverrideDot
                        active={isOverridden("flexWrap")}
                        title={t.inspector.clearOverrideHint}
                        onClick={() => onClearDesignOverride("flexWrap")}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(["wrap", "nowrap"] as const).map((wrap) => (
                        <button
                          key={wrap}
                          type="button"
                          onClick={() => onDesignChange("flexWrap", wrap)}
                          className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                            d.flexWrap === wrap
                              ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                              : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                          }`}
                        >
                          {t.inspector.flexWrapOptions[wrap]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                      {t.inspector.justifyLabel}
                      <OverrideDot
                        active={isOverridden("justifyContent")}
                        title={t.inspector.clearOverrideHint}
                        onClick={() => onClearDesignOverride("justifyContent")}
                      />
                    </div>
                    <div className="grid grid-cols-5 gap-0.5">
                      {(
                        [
                          "flex-start",
                          "center",
                          "flex-end",
                          "space-between",
                          "space-around",
                        ] as const
                      ).map((jc) => (
                        <button
                          key={jc}
                          type="button"
                          title={jc}
                          onClick={() => onDesignChange("justifyContent", jc)}
                          className={`h-7 px-0.5 rounded-[3px] border text-[9px] font-bold truncate ${
                            d.justifyContent === jc
                              ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                              : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                          }`}
                        >
                          {t.inspector.justifyOptions[jc]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                    {t.inspector.fields.columns}
                    <OverrideDot
                      active={isOverridden("columns")}
                      title={t.inspector.clearOverrideHint}
                      onClick={() => onClearDesignOverride("columns")}
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {([1, 2, 3, 4] as const).map((col) => (
                      <button
                        key={col}
                        type="button"
                        data-testid={`design-cols-${col}`}
                        onClick={() => onDesignChange("columns", col)}
                        className={`h-7 rounded-[4px] border text-[11px] font-mono font-semibold ${
                          d.columns === col
                            ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                            : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                        }`}
                      >
                        {col}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <ScrubberField
                label={t.inspector.fields.gap}
                testId="design-gap"
                value={d.gap}
                min={0}
                max={64}
                step={2}
                unit="px"
                overridden={isOverridden("gap")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("gap")}
                onChange={(v) => onDesignChange("gap", v)}
                onActiveChange={(active) => onSpacingHighlightChange(active ? "gap" : null)}
              />
            </Accordion>

            {/* 2. Отступы с живой подсветкой */}
            <Accordion
              title={t.inspector.accordions.spacing}
              defaultOpen
              hasOverride={
                isOverridden("paddingTop") ||
                isOverridden("paddingBottom") ||
                isOverridden("paddingX") ||
                isOverridden("marginTop") ||
                isOverridden("marginBottom")
              }
            >
              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)]">
                  {t.inspector.spacingPresets.label}
                </div>
                <div
                  className="grid grid-cols-4 gap-1"
                  onMouseEnter={() => onSpacingHighlightChange("all")}
                  onMouseLeave={() => onSpacingHighlightChange(null)}
                >
                  {SPACING_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`spacing-preset-${preset.id}`}
                      onClick={() => onDesignBatchChange(preset.patch)}
                      className="h-7 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:border-[var(--studio-accent)] text-[10px] font-bold text-[var(--studio-ink)]"
                    >
                      {t.inspector.spacingPresets[preset.id]}
                    </button>
                  ))}
                </div>
              </div>

              <ScrubberField
                label={t.inspector.fields.paddingTop}
                testId="design-paddingTop"
                value={d.paddingTop}
                min={0}
                max={160}
                step={4}
                unit="px"
                overridden={isOverridden("paddingTop")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("paddingTop")}
                onChange={(v) => onDesignChange("paddingTop", v)}
                onActiveChange={(active) => onSpacingHighlightChange(active ? "paddingTop" : null)}
              />
              <ScrubberField
                label={t.inspector.fields.paddingBottom}
                testId="design-paddingBottom"
                value={d.paddingBottom}
                min={0}
                max={160}
                step={4}
                unit="px"
                overridden={isOverridden("paddingBottom")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("paddingBottom")}
                onChange={(v) => onDesignChange("paddingBottom", v)}
                onActiveChange={(active) =>
                  onSpacingHighlightChange(active ? "paddingBottom" : null)
                }
              />
              <ScrubberField
                label={t.inspector.fields.paddingX}
                testId="design-paddingX"
                value={d.paddingX}
                min={0}
                max={96}
                step={4}
                unit="px"
                overridden={isOverridden("paddingX")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("paddingX")}
                onChange={(v) => onDesignChange("paddingX", v)}
                onActiveChange={(active) => onSpacingHighlightChange(active ? "paddingX" : null)}
              />
              <ScrubberField
                label={t.inspector.fields.marginTop}
                testId="design-marginTop"
                value={d.marginTop}
                min={0}
                max={120}
                step={4}
                unit="px"
                overridden={isOverridden("marginTop")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("marginTop")}
                onChange={(v) => onDesignChange("marginTop", v)}
                onActiveChange={(active) => onSpacingHighlightChange(active ? "marginTop" : null)}
              />
              <ScrubberField
                label={t.inspector.fields.marginBottom}
                testId="design-marginBottom"
                value={d.marginBottom}
                min={0}
                max={120}
                step={4}
                unit="px"
                overridden={isOverridden("marginBottom")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("marginBottom")}
                onChange={(v) => onDesignChange("marginBottom", v)}
                onActiveChange={(active) =>
                  onSpacingHighlightChange(active ? "marginBottom" : null)
                }
              />
            </Accordion>

            {/* 3. Скругление, рамки и тень */}
            <Accordion
              title={t.inspector.accordions.surface}
              hasOverride={
                isOverridden("blockRadius") ||
                isOverridden("cardRadius") ||
                isOverridden("buttonRadius") ||
                isOverridden("borderWidth") ||
                isOverridden("borderColor") ||
                isOverridden("shadow") ||
                isOverridden("opacity")
              }
            >
              <RadiusSelector
                label={t.inspector.fields.blockRadius}
                testIdPrefix="design-blockRadius"
                value={d.blockRadius}
                overridden={isOverridden("blockRadius")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("blockRadius")}
                onChange={(v) => onDesignChange("blockRadius", v)}
              />
              <RadiusSelector
                label={t.inspector.fields.cardRadius}
                value={d.cardRadius}
                overridden={isOverridden("cardRadius")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("cardRadius")}
                onChange={(v) => onDesignChange("cardRadius", v)}
              />
              <RadiusSelector
                label={t.inspector.fields.buttonRadius}
                value={d.buttonRadius}
                overridden={isOverridden("buttonRadius")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("buttonRadius")}
                onChange={(v) => onDesignChange("buttonRadius", v)}
              />
              <ScrubberField
                label={t.inspector.fields.borderWidth}
                value={d.borderWidth}
                min={0}
                max={8}
                unit="px"
                overridden={isOverridden("borderWidth")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("borderWidth")}
                onChange={(v) => onDesignChange("borderWidth", v)}
              />
              {d.borderWidth > 0 && (
                <ColorRow
                  label={t.inspector.fields.borderColor}
                  value={d.borderColor}
                  swatches={swatches}
                  overridden={isOverridden("borderColor")}
                  clearTitle={t.inspector.clearOverrideHint}
                  onClearOverride={() => onClearDesignOverride("borderColor")}
                  onChange={(v) => onDesignChange("borderColor", v)}
                />
              )}
              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                  {t.inspector.fields.shadow}
                  <OverrideDot
                    active={isOverridden("shadow")}
                    title={t.inspector.clearOverrideHint}
                    onClick={() => onClearDesignOverride("shadow")}
                  />
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {(["none", "sm", "md", "lg", "xl"] as ShadowPreset[]).map((sh) => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => onDesignChange("shadow", sh)}
                      className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                        d.shadow === sh
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                      }`}
                    >
                      {t.inspector.shadowOptions[sh]}
                    </button>
                  ))}
                </div>
              </div>
              <ScrubberField
                label={t.inspector.fields.opacity}
                value={Math.round(d.opacity * 100)}
                min={20}
                max={100}
                unit="%"
                overridden={isOverridden("opacity")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("opacity")}
                onChange={(v) => onDesignChange("opacity", Number((v / 100).toFixed(2)))}
              />
            </Accordion>

            {/* 4. Фон и цвета */}
            <Accordion
              title={t.inspector.accordions.colors}
              hasOverride={
                isOverridden("surfaceTheme") ||
                isOverridden("backgroundColor") ||
                isOverridden("gradientEnabled") ||
                isOverridden("backgroundImage") ||
                isOverridden("backgroundOverlay") ||
                isOverridden("textColor") ||
                isOverridden("accentColor")
              }
            >
              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)]">
                  {t.inspector.fields.surfaceTheme}
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {SURFACE_THEME_OPTIONS.map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      onClick={() => onDesignBatchChange(getSurfaceThemePatch(theme, brand))}
                      className={`h-7 rounded-[4px] border text-[10px] font-bold truncate ${
                        d.surfaceTheme === theme
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                      }`}
                    >
                      {t.inspector.themeOptions[theme]}
                    </button>
                  ))}
                </div>
              </div>

              <ColorRow
                label={t.inspector.fields.backgroundColor}
                value={d.backgroundColor}
                swatches={swatches}
                overridden={isOverridden("backgroundColor")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("backgroundColor")}
                onChange={(v) => onDesignBatchChange({ backgroundColor: v, surfaceTheme: "custom" })}
              />

              <label className="flex items-center justify-between gap-2 text-[11px] text-[var(--studio-ink)] pt-1 border-t border-[var(--studio-border)]">
                <span>{t.inspector.gradientEnable}</span>
                <input
                  type="checkbox"
                  data-testid="gradient-enabled-toggle"
                  checked={d.gradientEnabled}
                  onChange={(e) => onDesignChange("gradientEnabled", e.target.checked)}
                  className="w-4 h-4 accent-[#d95d39]"
                />
              </label>

              {d.gradientEnabled && (
                <div className="space-y-3 pl-2.5 border-l-2 border-[var(--studio-border-strong)]">
                  {/* Живая полоса предпросмотра с границами остановок */}
                  <div className="space-y-1.5">
                    <div
                      className="relative h-8 rounded-[4px] border border-[var(--studio-border-strong)] overflow-hidden"
                      style={{ background: buildGradientCss(d) }}
                    >
                      <span
                        title={`${d.gradientFrom} ${d.gradientFromPos}%`}
                        className="absolute top-0 bottom-0 w-0.5 bg-white shadow"
                        style={{ left: `${d.gradientFromPos}%` }}
                      />
                      {d.gradientMidEnabled && (
                        <span
                          title={`${d.gradientMid} ${d.gradientMidPos}%`}
                          className="absolute top-0 bottom-0 w-0.5 bg-white shadow"
                          style={{ left: `${d.gradientMidPos}%` }}
                        />
                      )}
                      <span
                        title={`${d.gradientTo} ${d.gradientToPos}%`}
                        className="absolute top-0 bottom-0 w-0.5 bg-white shadow"
                        style={{ left: `calc(${d.gradientToPos}% - 2px)` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-[var(--studio-ink-dim)]">
                        {d.gradientFromPos}%
                        {d.gradientMidEnabled ? ` / ${d.gradientMidPos}%` : ""}
                        {` / ${d.gradientToPos}%`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onDesignBatchChange({
                            gradientFrom: d.gradientTo,
                            gradientTo: d.gradientFrom,
                          })
                        }
                        className="h-6 px-2 rounded-[3px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] text-[10px] font-bold text-[var(--studio-ink)]"
                      >
                        {t.inspector.gradientSwap}
                      </button>
                    </div>
                  </div>

                  {/* Тип градиента: Linear / Radial */}
                  <div className="space-y-1">
                    <div className="text-[11px] text-[var(--studio-ink-muted)]">
                      {t.inspector.gradientType}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(
                        [
                          { id: "linear", label: t.inspector.gradientLinear },
                          { id: "radial", label: t.inspector.gradientRadial },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`gradient-type-${opt.id}`}
                          onClick={() => onDesignChange("gradientType", opt.id)}
                          className={`h-7 px-1 rounded-[4px] border text-[10px] font-bold truncate ${
                            d.gradientType === opt.id
                              ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                              : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Направление для linear / форма и центр для radial */}
                  {d.gradientType === "linear" ? (
                    <ScrubberField
                      label={t.inspector.gradientAngle}
                      testId="gradient-angle"
                      value={d.gradientAngle}
                      min={0}
                      max={360}
                      step={5}
                      unit="°"
                      clearTitle={t.inspector.clearOverrideHint}
                      onChange={(v) => onDesignChange("gradientAngle", v)}
                    />
                  ) : (
                    <div className="space-y-2.5">
                      <div className="space-y-1">
                        <div className="text-[11px] text-[var(--studio-ink-muted)]">
                          {t.inspector.gradientShape}
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          {(["ellipse", "circle"] as const).map((shape) => (
                            <button
                              key={shape}
                              type="button"
                              onClick={() => onDesignChange("gradientRadialShape", shape)}
                              className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                                d.gradientRadialShape === shape
                                  ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                                  : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                              }`}
                            >
                              {shape === "ellipse"
                                ? t.inspector.gradientEllipse
                                : t.inspector.gradientCircle}
                            </button>
                          ))}
                        </div>
                      </div>
                      <ScrubberField
                        label={t.inspector.gradientPosX}
                        testId="gradient-posX"
                        value={d.gradientRadialPosX}
                        min={0}
                        max={100}
                        unit="%"
                        clearTitle={t.inspector.clearOverrideHint}
                        onChange={(v) => onDesignChange("gradientRadialPosX", v)}
                      />
                      <ScrubberField
                        label={t.inspector.gradientPosY}
                        testId="gradient-posY"
                        value={d.gradientRadialPosY}
                        min={0}
                        max={100}
                        unit="%"
                        clearTitle={t.inspector.clearOverrideHint}
                        onChange={(v) => onDesignChange("gradientRadialPosY", v)}
                      />
                    </div>
                  )}

                  {/* Цвет 1 и его граница */}
                  <div className="space-y-2 pt-2 border-t border-[var(--studio-border)]">
                    <ColorRow
                      label={t.inspector.gradientFrom}
                      value={d.gradientFrom}
                      swatches={swatches}
                      clearTitle={t.inspector.clearOverrideHint}
                      onChange={(v) => onDesignChange("gradientFrom", v)}
                    />
                    <ScrubberField
                      label={t.inspector.gradientFromPos}
                      testId="gradient-fromPos"
                      value={d.gradientFromPos}
                      min={0}
                      max={100}
                      unit="%"
                      clearTitle={t.inspector.clearOverrideHint}
                      onChange={(v) => onDesignChange("gradientFromPos", v)}
                    />
                  </div>

                  {/* Опциональный промежуточный цвет */}
                  <div className="space-y-2 pt-2 border-t border-[var(--studio-border)]">
                    <label className="flex items-center justify-between gap-2 text-[11px] text-[var(--studio-ink)]">
                      <span>{t.inspector.gradientMidEnable}</span>
                      <input
                        type="checkbox"
                        data-testid="gradient-mid-toggle"
                        checked={d.gradientMidEnabled}
                        onChange={(e) => onDesignChange("gradientMidEnabled", e.target.checked)}
                        className="w-4 h-4 accent-[#d95d39]"
                      />
                    </label>
                    {d.gradientMidEnabled && (
                      <>
                        <ColorRow
                          label={t.inspector.gradientMid}
                          value={d.gradientMid}
                          swatches={swatches}
                          clearTitle={t.inspector.clearOverrideHint}
                          onChange={(v) => onDesignChange("gradientMid", v)}
                        />
                        <ScrubberField
                          label={t.inspector.gradientMidPos}
                          testId="gradient-midPos"
                          value={d.gradientMidPos}
                          min={0}
                          max={100}
                          unit="%"
                          clearTitle={t.inspector.clearOverrideHint}
                          onChange={(v) => onDesignChange("gradientMidPos", v)}
                        />
                      </>
                    )}
                  </div>

                  {/* Цвет 2 и его граница */}
                  <div className="space-y-2 pt-2 border-t border-[var(--studio-border)]">
                    <ColorRow
                      label={t.inspector.gradientTo}
                      value={d.gradientTo}
                      swatches={swatches}
                      clearTitle={t.inspector.clearOverrideHint}
                      onChange={(v) => onDesignChange("gradientTo", v)}
                    />
                    <ScrubberField
                      label={t.inspector.gradientToPos}
                      testId="gradient-toPos"
                      value={d.gradientToPos}
                      min={0}
                      max={100}
                      unit="%"
                      clearTitle={t.inspector.clearOverrideHint}
                      onChange={(v) => onDesignChange("gradientToPos", v)}
                    />
                  </div>

                  {/* Быстрые пресеты */}
                  <div className="space-y-1.5 pt-2 border-t border-[var(--studio-border)]">
                    <div className="text-[11px] text-[var(--studio-ink-muted)]">
                      {t.inspector.gradientPresets}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { from: "#faf8f5", to: "#e8dfd1", type: "linear" as const, angle: 160, fromPos: 0, toPos: 100 },
                        { from: "#1f2933", to: "#0f172a", type: "linear" as const, angle: 135, fromPos: 15, toPos: 85 },
                        { from: "#d95d39", to: "#1c1b19", type: "radial" as const, angle: 135, fromPos: 0, toPos: 95 },
                        { from: "#1e4d7b", to: "#143759", type: "radial" as const, angle: 180, fromPos: 10, toPos: 100 },
                      ].map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`Preset ${idx + 1}`}
                          onClick={() =>
                            onDesignBatchChange({
                              gradientEnabled: true,
                              gradientType: p.type,
                              gradientFrom: p.from,
                              gradientTo: p.to,
                              gradientAngle: p.angle,
                              gradientFromPos: p.fromPos,
                              gradientToPos: p.toPos,
                              gradientMidEnabled: false,
                            })
                          }
                          className="h-7 rounded-[4px] border border-[var(--studio-border-strong)] hover:border-[var(--studio-accent)]"
                          style={{
                            background:
                              p.type === "radial"
                                ? `radial-gradient(ellipse at 50% 50%, ${p.from} ${p.fromPos}%, ${p.to} ${p.toPos}%)`
                                : `linear-gradient(${p.angle}deg, ${p.from} ${p.fromPos}%, ${p.to} ${p.toPos}%)`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-1 border-t border-[var(--studio-border)]">
                <ImageUploader
                  locale={locale}
                  value={d.backgroundImage}
                  onChange={(url) => onDesignChange("backgroundImage", url)}
                  label={t.inspector.backgroundImage}
                  testIdPrefix="bg-media"
                />
                {d.backgroundImage && (
                  <ScrubberField
                    label={t.inspector.backgroundOverlay}
                    value={Math.round(d.backgroundOverlay * 100)}
                    min={0}
                    max={90}
                    step={5}
                    unit="%"
                    clearTitle={t.inspector.clearOverrideHint}
                    onChange={(v) =>
                      onDesignChange("backgroundOverlay", Number((v / 100).toFixed(2)))
                    }
                  />
                )}
              </div>

              <div className="space-y-2.5 pt-1 border-t border-[var(--studio-border)]">
                <ColorRow
                  label={t.inspector.fields.textColor}
                  value={d.textColor}
                  swatches={swatches}
                  overridden={isOverridden("textColor")}
                  clearTitle={t.inspector.clearOverrideHint}
                  onClearOverride={() => onClearDesignOverride("textColor")}
                  onChange={(v) => onDesignChange("textColor", v)}
                />
                <ColorRow
                  label={t.inspector.fields.accentColor}
                  value={d.accentColor}
                  swatches={swatches}
                  overridden={isOverridden("accentColor")}
                  clearTitle={t.inspector.clearOverrideHint}
                  onClearOverride={() => onClearDesignOverride("accentColor")}
                  onChange={(v) => onDesignChange("accentColor", v)}
                />
              </div>
            </Accordion>

            {/* 5. Типографика */}
            <Accordion
              title={t.inspector.accordions.typography}
              hasOverride={
                isOverridden("headingFont") ||
                isOverridden("headingSize") ||
                isOverridden("bodySize") ||
                isOverridden("headingWeight") ||
                isOverridden("lineHeight") ||
                isOverridden("letterSpacing")
              }
            >
              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                  {t.inspector.fields.headingFont}
                  <OverrideDot
                    active={isOverridden("headingFont")}
                    title={t.inspector.clearOverrideHint}
                    onClick={() => onClearDesignOverride("headingFont")}
                  />
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(["auto", "sans", "serif", "mono"] as const).map((font) => (
                    <button
                      key={font}
                      type="button"
                      onClick={() => onDesignChange("headingFont", font)}
                      className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                        d.headingFont === font
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                      }`}
                    >
                      {t.inspector.fontOptions[font]}
                    </button>
                  ))}
                </div>
              </div>

              <ScrubberField
                label={t.inspector.fields.headingSize}
                testId="design-headingSize"
                value={d.headingSize}
                min={20}
                max={72}
                unit="px"
                overridden={isOverridden("headingSize")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("headingSize")}
                onChange={(v) => onDesignChange("headingSize", v)}
              />
              <ScrubberField
                label={t.inspector.fields.bodySize}
                testId="design-bodySize"
                value={d.bodySize}
                min={12}
                max={24}
                unit="px"
                overridden={isOverridden("bodySize")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("bodySize")}
                onChange={(v) => onDesignChange("bodySize", v)}
              />

              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)] flex items-center gap-1.5">
                  {t.inspector.fields.headingWeight}
                  <OverrideDot
                    active={isOverridden("headingWeight")}
                    title={t.inspector.clearOverrideHint}
                    onClick={() => onClearDesignOverride("headingWeight")}
                  />
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {([400, 500, 600, 700, 800] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onDesignChange("headingWeight", w)}
                      className={`h-7 rounded-[4px] border text-[11px] font-mono ${
                        d.headingWeight === w
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)] font-semibold"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <ScrubberField
                label={t.inspector.fields.lineHeight}
                testId="design-lineHeight"
                value={d.lineHeight}
                min={1}
                max={2}
                step={0.05}
                overridden={isOverridden("lineHeight")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("lineHeight")}
                onChange={(v) => onDesignChange("lineHeight", Number(v.toFixed(2)))}
              />
              <ScrubberField
                label={t.inspector.fields.letterSpacing}
                testId="design-letterSpacing"
                value={d.letterSpacing}
                min={-0.06}
                max={0.2}
                step={0.01}
                unit="em"
                overridden={isOverridden("letterSpacing")}
                clearTitle={t.inspector.clearOverrideHint}
                onClearOverride={() => onClearDesignOverride("letterSpacing")}
                onChange={(v) => onDesignChange("letterSpacing", Number(v.toFixed(2)))}
              />
            </Accordion>

            <button
              type="button"
              data-testid="btn-reset-design"
              onClick={onResetDesign}
              className="w-full h-8 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] text-[11px] font-bold text-[var(--studio-ink)]"
            >
              {breakpoint === "desktop" ? t.inspector.resetDesign : t.inspector.resetBreakpoint}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

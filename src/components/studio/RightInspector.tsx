"use client";

import React, { useState } from "react";
import { BUILTIN_IMAGES, countDesignOverrides, resolveBlockDesign } from "@/lib/templates";
import { FIELD_LABELS, STUDIO_COPY } from "@/lib/studio-i18n";
import type {
  BlockDesignBase,
  BlockInstance,
  Breakpoint,
  InspectorTab,
  Locale,
} from "@/types/sitecraft";
import { IconChevronDown, IconDesktop, IconMobile, IconTablet } from "@/components/icons/StudioIcons";

interface RightInspectorProps {
  locale: Locale;
  breakpoint: Breakpoint;
  onBreakpointChange: (bp: Breakpoint) => void;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  block: BlockInstance | null;
  onFieldChange: (field: string, value: string) => void;
  onMediaChange: (url: string) => void;
  onDesignChange: <K extends keyof BlockDesignBase>(key: K, value: BlockDesignBase[K]) => void;
  onResetDesign: () => void;
}

function RangeRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  overridden,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  overridden?: boolean;
  onChange: (next: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[var(--studio-ink-muted)] flex items-center gap-1.5 truncate">
          {label}
          {overridden && (
            <span
              title="Переопределено для текущего брейкпоинта"
              className="w-1.5 h-1.5 rounded-full bg-[var(--studio-accent)] shrink-0"
            />
          )}
        </span>
        <span className="font-mono tabular-nums text-[var(--studio-ink)]">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-range"
      />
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
      {open && <div className="p-3 pt-2 border-t border-[var(--studio-border)] space-y-3">{children}</div>}
    </section>
  );
}

export function RightInspector({
  locale,
  breakpoint,
  onBreakpointChange,
  activeTab,
  onTabChange,
  block,
  onFieldChange,
  onMediaChange,
  onDesignChange,
  onResetDesign,
}: RightInspectorProps) {
  const t = STUDIO_COPY[locale];

  const isOverridden = (key: keyof BlockDesignBase) => {
    if (!block || breakpoint === "desktop") return false;
    return block.design.responsive?.[breakpoint]?.[key] !== undefined;
  };

  const d = block ? resolveBlockDesign(block.design, breakpoint) : null;
  const overrideCount = block ? countDesignOverrides(block.design, breakpoint) : 0;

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
                        rows={3}
                        value={val}
                        onChange={(e) => onFieldChange(key, e.target.value)}
                        className="w-full rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 py-1.5 text-[12px] text-[var(--studio-ink)] focus:border-[var(--studio-accent)] outline-none resize-y"
                      />
                    ) : (
                      <input
                        id={`field-${block.id}-${key}`}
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
                <div className="pt-2 border-t border-[var(--studio-border)] space-y-2">
                  <label
                    htmlFor={`media-${block.id}`}
                    className="block text-[11px] font-bold text-[var(--studio-ink-muted)]"
                  >
                    {t.inspector.mediaUrl}
                  </label>
                  <input
                    id={`media-${block.id}`}
                    type="text"
                    value={block.media?.image ?? ""}
                    onChange={(e) => onMediaChange(e.target.value)}
                    placeholder="/builtin/..."
                    className="w-full h-8 rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 text-[11px] font-mono text-[var(--studio-ink)]"
                  />
                  <div className="text-[11px] text-[var(--studio-ink-dim)]">{t.inspector.mediaBuiltin}</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {BUILTIN_IMAGES.map((img) => {
                      const active = block.media?.image === img.url;
                      return (
                        <button
                          key={img.url}
                          type="button"
                          onClick={() => onMediaChange(img.url)}
                          title={img.label[locale]}
                          className={`rounded-[4px] overflow-hidden border aspect-[3/2] ${
                            active ? "border-[var(--studio-accent)]" : "border-[var(--studio-border)]"
                          }`}
                        >
                          <img src={img.url} alt={img.label[locale]} className="w-full h-full object-cover" />
                        </button>
                      );
                    })}
                  </div>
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
                <span className="font-mono text-[var(--studio-accent)]">
                  {t.inspector.overrideCount}: {overrideCount}
                </span>
              )}
            </div>

            <Accordion
              title={t.inspector.accordions.layout}
              defaultOpen
              hasOverride={
                isOverridden("blockWidthPct") ||
                isOverridden("containerMaxWidth") ||
                isOverridden("minHeight") ||
                isOverridden("columns") ||
                isOverridden("layoutMode") ||
                isOverridden("horizontalAlign")
              }
            >
              <RangeRow
                label={t.inspector.fields.blockWidthPct}
                value={d.blockWidthPct}
                min={50}
                max={100}
                unit="%"
                overridden={isOverridden("blockWidthPct")}
                onChange={(v) => onDesignChange("blockWidthPct", v)}
              />
              <RangeRow
                label={t.inspector.fields.containerMaxWidth}
                value={d.containerMaxWidth}
                min={640}
                max={1440}
                step={20}
                unit="px"
                overridden={isOverridden("containerMaxWidth")}
                onChange={(v) => onDesignChange("containerMaxWidth", v)}
              />
              <RangeRow
                label={t.inspector.fields.minHeight}
                value={d.minHeight}
                min={0}
                max={760}
                step={20}
                unit="px"
                overridden={isOverridden("minHeight")}
                onChange={(v) => onDesignChange("minHeight", v)}
              />
              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)]">
                  {t.inspector.fields.horizontalAlign}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(["left", "center", "right"] as const).map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => onDesignChange("horizontalAlign", al)}
                      className={`h-7 rounded-[4px] border text-[11px] font-bold ${
                        d.horizontalAlign === al
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                      }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] text-[var(--studio-ink-muted)]">{t.inspector.fields.columns}</div>
                <div className="grid grid-cols-4 gap-1">
                  {([1, 2, 3, 4] as const).map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => onDesignChange("columns", col)}
                      className={`h-7 rounded-[4px] border text-[11px] font-mono font-semibold ${
                        d.columns === col
                          ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "bg-[var(--studio-surface)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                      }`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>
            </Accordion>

            <Accordion
              title={t.inspector.accordions.spacing}
              hasOverride={
                isOverridden("paddingTop") ||
                isOverridden("paddingBottom") ||
                isOverridden("paddingX") ||
                isOverridden("marginTop") ||
                isOverridden("marginBottom")
              }
            >
              <RangeRow
                label={t.inspector.fields.paddingTop}
                value={d.paddingTop}
                min={0}
                max={160}
                step={4}
                unit="px"
                overridden={isOverridden("paddingTop")}
                onChange={(v) => onDesignChange("paddingTop", v)}
              />
              <RangeRow
                label={t.inspector.fields.paddingBottom}
                value={d.paddingBottom}
                min={0}
                max={160}
                step={4}
                unit="px"
                overridden={isOverridden("paddingBottom")}
                onChange={(v) => onDesignChange("paddingBottom", v)}
              />
              <RangeRow
                label={t.inspector.fields.paddingX}
                value={d.paddingX}
                min={0}
                max={96}
                step={4}
                unit="px"
                overridden={isOverridden("paddingX")}
                onChange={(v) => onDesignChange("paddingX", v)}
              />
              <RangeRow
                label={t.inspector.fields.marginTop}
                value={d.marginTop}
                min={0}
                max={120}
                step={4}
                unit="px"
                overridden={isOverridden("marginTop")}
                onChange={(v) => onDesignChange("marginTop", v)}
              />
              <RangeRow
                label={t.inspector.fields.marginBottom}
                value={d.marginBottom}
                min={0}
                max={120}
                step={4}
                unit="px"
                overridden={isOverridden("marginBottom")}
                onChange={(v) => onDesignChange("marginBottom", v)}
              />
            </Accordion>

            <Accordion title={t.inspector.accordions.surface}>
              <RangeRow
                label={t.inspector.fields.blockRadius}
                value={d.blockRadius === 9999 ? 24 : d.blockRadius}
                min={0}
                max={24}
                step={4}
                unit="px"
                onChange={(v) => onDesignChange("blockRadius", v as BlockDesignBase["blockRadius"])}
              />
              <RangeRow
                label={t.inspector.fields.borderWidth}
                value={d.borderWidth}
                min={0}
                max={8}
                unit="px"
                onChange={(v) => onDesignChange("borderWidth", v)}
              />
              <RangeRow
                label={t.inspector.fields.opacity}
                value={Math.round(d.opacity * 100)}
                min={20}
                max={100}
                unit="%"
                onChange={(v) => onDesignChange("opacity", v / 100)}
              />
            </Accordion>

            <Accordion title={t.inspector.accordions.colors}>
              {(
                [
                  { key: "backgroundColor", label: t.inspector.fields.backgroundColor },
                  { key: "textColor", label: t.inspector.fields.textColor },
                  { key: "accentColor", label: t.inspector.fields.accentColor },
                ] as const
              ).map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--studio-ink-muted)]">{label}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={d[key]}
                      onChange={(e) => onDesignChange(key, e.target.value)}
                      className="w-7 h-7 rounded-[3px] border border-[var(--studio-border-strong)] bg-transparent p-0"
                    />
                    <span className="font-mono text-[11px] text-[var(--studio-ink)] w-[62px]">
                      {d[key]}
                    </span>
                  </div>
                </div>
              ))}
            </Accordion>

            <Accordion title={t.inspector.accordions.typography}>
              <RangeRow
                label={t.inspector.fields.headingSize}
                value={d.headingSize}
                min={20}
                max={72}
                unit="px"
                overridden={isOverridden("headingSize")}
                onChange={(v) => onDesignChange("headingSize", v)}
              />
              <RangeRow
                label={t.inspector.fields.bodySize}
                value={d.bodySize}
                min={12}
                max={24}
                unit="px"
                overridden={isOverridden("bodySize")}
                onChange={(v) => onDesignChange("bodySize", v)}
              />
            </Accordion>

            <button
              type="button"
              onClick={onResetDesign}
              className="w-full h-8 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] text-[11px] font-bold text-[var(--studio-ink)]"
            >
              {t.inspector.resetDesign}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

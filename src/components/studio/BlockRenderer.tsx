"use client";

import React, { useMemo, useState } from "react";
import { formatUzs, resolveBlockDesign } from "@/lib/templates";
import { applyDataFieldsToHtml } from "@/lib/sanitize-html";
import { buildGradientCss } from "@/lib/style-generator";
import {
  buildPaletteAdaptationCss,
  compileTailwindClasses,
} from "@/lib/tailwind-runtime";
import type {
  BlockInstance,
  Breakpoint,
  CmsCategory,
  CmsItem,
  Locale,
  SiteBrand,
  SpacingHighlight,
} from "@/types/sitecraft";
import { InlineEditableText } from "@/components/studio/InlineEditableText";

interface BlockRendererProps {
  block: BlockInstance;
  locale: Locale;
  breakpoint: Breakpoint;
  brand: SiteBrand;
  categories: CmsCategory[];
  items: CmsItem[];
  isSelected: boolean;
  spacingHighlight?: SpacingHighlight;
  onFieldChange: (field: string, value: string) => void;
  onEditingChange?: (editing: boolean) => void;
}

const SHADOW_MAP = {
  none: "none",
  sm: "0 1px 3px rgba(0,0,0,0.08)",
  md: "0 4px 12px rgba(0,0,0,0.12)",
  lg: "0 10px 28px rgba(0,0,0,0.16)",
  xl: "0 20px 44px rgba(0,0,0,0.22)",
};

function resolveFontFamily(headingFont: string, brand: SiteBrand): string {
  if (headingFont === "serif") return "var(--font-serif), Georgia, serif";
  if (headingFont === "sans") return "var(--font-display), var(--font-sans), sans-serif";
  if (headingFont === "mono") return "var(--font-mono), monospace";
  return brand.headingFont;
}

export function BlockRenderer({
  block,
  locale,
  breakpoint,
  brand,
  categories,
  items,
  isSelected,
  spacingHighlight = null,
  onFieldChange,
  onEditingChange,
}: BlockRendererProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<string>("all");
  const d = resolveBlockDesign(block.design, breakpoint);
  const c = block.content[locale] ?? block.content.ru ?? {};
  const fallback = block.content.ru ?? {};
  const text = (key: string) => (c[key] !== undefined && c[key] !== "" ? c[key] : fallback[key] ?? "");

  const headingFamily = resolveFontFamily(d.headingFont, brand);
  const isStacked = d.layoutMode === "stacked" || breakpoint === "mobile";
  const alignItems =
    d.horizontalAlign === "center" ? "center" : d.horizontalAlign === "right" ? "flex-end" : "flex-start";
  const textAlign = d.horizontalAlign;

  const bgValue = d.gradientEnabled
    ? buildGradientCss(d)
    : d.backgroundColor;

  const sectionStyle: React.CSSProperties = {
    width: `${d.blockWidthPct}%`,
    margin: `${d.marginTop}px auto ${d.marginBottom}px`,
    paddingTop: `${d.paddingTop}px`,
    paddingBottom: `${d.paddingBottom}px`,
    paddingLeft: `${d.paddingX}px`,
    paddingRight: `${d.paddingX}px`,
    minHeight: d.minHeight > 0 ? `${d.minHeight}px` : undefined,
    background: bgValue,
    color: d.textColor,
    borderRadius: d.blockRadius === 9999 ? "9999px" : `${d.blockRadius}px`,
    border: d.borderWidth > 0 ? `${d.borderWidth}px solid ${d.borderColor}` : undefined,
    boxShadow: SHADOW_MAP[d.shadow],
    opacity: d.opacity,
    display: "flex",
    flexDirection: "column",
    justifyContent:
      d.verticalAlign === "start"
        ? "flex-start"
        : d.verticalAlign === "end"
          ? "flex-end"
          : "center",
    position: "relative",
    overflow: "hidden",
    fontFamily: brand.bodyFont,
    fontSize: `${d.bodySize}px`,
    lineHeight: d.lineHeight,
  };

  const containerStyle: React.CSSProperties = {
    width: "100%",
    maxWidth: `${d.containerMaxWidth}px`,
    margin: "0 auto",
    position: "relative",
    zIndex: 2,
  };

  const headingStyle: React.CSSProperties = {
    fontFamily: headingFamily,
    fontSize: `${d.headingSize}px`,
    fontWeight: d.headingWeight,
    letterSpacing: `${d.letterSpacing}em`,
    lineHeight: 1.12,
    color: d.textColor,
  };

  const buttonStyle: React.CSSProperties = {
    backgroundColor: d.accentColor,
    color: "#fffdfb",
    borderRadius: d.buttonRadius === 9999 ? "9999px" : `${d.buttonRadius}px`,
    padding: "11px 20px",
    fontSize: "14px",
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const outlineButtonStyle: React.CSSProperties = {
    border: `1px solid ${d.textColor}33`,
    color: d.textColor,
    borderRadius: d.buttonRadius === 9999 ? "9999px" : `${d.buttonRadius}px`,
    padding: "11px 20px",
    fontSize: "14px",
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const cardStyle: React.CSSProperties = {
    borderRadius: d.cardRadius === 9999 ? "9999px" : `${d.cardRadius}px`,
    border: `1px solid ${d.textColor}1f`,
  };

  const effectiveCols =
    breakpoint === "mobile" ? 1 : breakpoint === "tablet" ? Math.min(d.columns, 2) : d.columns;

  const isFlex = d.displayMode === "flex";
  const getLayoutStyle = (defaultGridTemplate: string, extra?: React.CSSProperties): React.CSSProperties => {
    if (d.displayMode === "flex") {
      return {
        display: "flex",
        flexDirection: d.flexDirection,
        flexWrap: d.flexWrap,
        justifyContent: d.justifyContent,
        alignItems:
          d.verticalAlign === "start"
            ? "flex-start"
            : d.verticalAlign === "end"
              ? "flex-end"
              : "center",
        gap: `${d.gap}px`,
        ...extra,
      };
    }
    if (d.displayMode === "grid") {
      return {
        display: "grid",
        gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
        gap: `${d.gap}px`,
        alignItems:
          d.verticalAlign === "start"
            ? "start"
            : d.verticalAlign === "end"
              ? "end"
              : "center",
        ...extra,
      };
    }
    return {
      display: "grid",
      gridTemplateColumns: defaultGridTemplate,
      gap: `${d.gap}px`,
      alignItems: "center",
      ...extra,
    };
  };

  const flexChildStyle: React.CSSProperties | undefined = isFlex
    ? { flex: d.flexDirection === "row" ? "1 1 220px" : "0 0 auto", width: d.flexDirection === "column" ? "100%" : undefined }
    : undefined;

  const filteredItems =
    activeCategoryId === "all"
      ? items
      : items.filter((item) => item.categoryId === activeCategoryId);

  const isDarkSurface = d.surfaceTheme === "dark";
  const chromeScopeId = `sc-chrome-${block.id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const chromeCss = useMemo(() => {
    if (block.type !== "chrome" || !block.chromeMeta) return "";
    const selector = `[data-chrome-scope="${chromeScopeId}"]`;
    const compiled =
      block.chromeMeta.compiledCss ??
      compileTailwindClasses(block.chromeMeta.rawHtml, selector);
    const adapted = block.chromeMeta.adaptToPalette
      ? buildPaletteAdaptationCss(selector, brand)
      : "";
    return [compiled, adapted].filter(Boolean).join("\n");
  }, [block.type, block.chromeMeta, chromeScopeId, brand]);

  const chromeHtml = useMemo(() => {
    if (block.type !== "chrome" || !block.chromeMeta) return "";
    const mergedFields = {
      ...(block.content.ru ?? {}),
      ...(block.content[locale] ?? {}),
    };
    return applyDataFieldsToHtml(block.chromeMeta.rawHtml, mergedFields);
  }, [block.type, block.chromeMeta, block.content, locale]);

  return (
    <section style={sectionStyle} data-block-id={block.id} data-block-type={block.type}>
      {d.backgroundImage && (
        <>
          <img
            src={d.backgroundImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ zIndex: 0 }}
          />
          <div
            aria-hidden="true"
            className="sc-bg-overlay absolute inset-0 pointer-events-none"
            style={{ backgroundColor: "#0e0d0c", opacity: d.backgroundOverlay, zIndex: 1 }}
          />
        </>
      )}

      <div className="sc-container" style={containerStyle}>
        {isSelected && spacingHighlight === "gap" && (
          <div
            data-testid="devtools-box-overlay"
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-30 flex items-stretch justify-center"
          >
            {effectiveCols > 1 ? (
              <div
                className="w-full h-full grid"
                style={{
                  gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                  columnGap: `${d.gap}px`,
                }}
              >
                {Array.from({ length: effectiveCols }).map((_, idx) => (
                  <div key={idx} className="relative h-full">
                    {idx < effectiveCols - 1 && (
                      <div
                        className="absolute top-0 bottom-0 flex items-center justify-center"
                        style={{
                          right: `-${d.gap}px`,
                          width: `${Math.max(d.gap, 2)}px`,
                          backgroundImage:
                            "repeating-linear-gradient(135deg, rgba(168,85,247,0.38) 0 4px, rgba(168,85,247,0.12) 4px 8px)",
                          borderLeft: "1px dashed #9333ea",
                          borderRight: "1px dashed #9333ea",
                        }}
                      >
                        <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#e9d5ff] px-1.5 py-0.5 rounded-[3px] whitespace-nowrap shadow">
                          gap: {d.gap}px
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="w-full self-center flex items-center justify-center"
                style={{
                  height: `${Math.max(d.gap, 2)}px`,
                  backgroundImage:
                    "repeating-linear-gradient(135deg, rgba(168,85,247,0.38) 0 4px, rgba(168,85,247,0.12) 4px 8px)",
                  borderTop: "1px dashed #9333ea",
                  borderBottom: "1px dashed #9333ea",
                }}
              >
                <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#e9d5ff] px-1.5 py-0.5 rounded-[3px] shadow">
                  gap: {d.gap}px
                </span>
              </div>
            )}
          </div>
        )}

        {isSelected && spacingHighlight === "containerMaxWidth" && (
          <div
            data-testid="devtools-box-overlay"
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-30"
            style={{
              backgroundColor: "rgba(111, 168, 220, 0.14)",
              borderLeft: "1px dashed #2b6cb0",
              borderRight: "1px dashed #2b6cb0",
            }}
          >
            <div className="absolute top-2 left-0 right-0 flex items-center">
              <span className="h-3 w-px bg-[#2b6cb0]" />
              <span className="flex-1 h-px bg-[#2b6cb0]" />
              <span className="mx-1.5 font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#bfdbfe] px-2 py-0.5 rounded-[3px] whitespace-nowrap shadow">
                max-width: {d.containerMaxWidth}px
              </span>
              <span className="flex-1 h-px bg-[#2b6cb0]" />
              <span className="h-3 w-px bg-[#2b6cb0]" />
            </div>
          </div>
        )}
        {block.type === "navbar" && (
          <header
            className="sc-layout"
            style={
              d.displayMode === "auto"
                ? {
                    display: "flex",
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: `${d.gap}px`,
                  }
                : getLayoutStyle(`repeat(${effectiveCols}, minmax(0, 1fr))`)
            }
          >
            <InlineEditableText
              as="span"
              value={text("brand")}
              onChange={(v) => onFieldChange("brand", v)}
              isBlockSelected={isSelected}
              onEditingChange={onEditingChange}
              className="text-[17px] font-bold tracking-tight shrink-0"
              style={{ fontFamily: headingFamily }}
            />
            <nav
              aria-label="Навигация сайта"
              className="flex flex-wrap items-center gap-4 text-[13px] font-bold"
            >
              {[1, 2, 3, 4].map((idx) => {
                const lbl = text(`link${idx}Label`);
                if (!lbl) return null;
                return (
                  <InlineEditableText
                    key={idx}
                    as="span"
                    value={lbl}
                    onChange={(v) => onFieldChange(`link${idx}Label`, v)}
                    isBlockSelected={isSelected}
                    onEditingChange={onEditingChange}
                    className="opacity-80 hover:opacity-100 whitespace-nowrap"
                  />
                );
              })}
            </nav>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className="inline-flex border rounded-[4px] overflow-hidden text-[10px] font-mono"
                style={{ borderColor: `${d.textColor}2b` }}
              >
                <span
                  className="px-2 py-1 font-bold"
                  style={
                    locale === "ru"
                      ? { backgroundColor: d.accentColor, color: "#fffdfb" }
                      : { opacity: 0.7 }
                  }
                >
                  RU
                </span>
                <span
                  className="px-2 py-1 font-bold"
                  style={
                    locale === "uz"
                      ? { backgroundColor: d.accentColor, color: "#fffdfb" }
                      : { opacity: 0.7 }
                  }
                >
                  UZ
                </span>
              </span>
              {text("ctaLabel") && (
                <span
                  className="sc-btn whitespace-nowrap"
                  style={{ ...buttonStyle, padding: "8px 14px", fontSize: "12px" }}
                >
                  {text("ctaLabel")}
                </span>
              )}
            </div>
          </header>
        )}

        {block.type === "hero" && (
          <div
            className="sc-layout"
            style={getLayoutStyle(
              isStacked ? "1fr" : "minmax(0, 1.12fr) minmax(0, 0.88fr)",
              { gap: `${d.gap + 12}px` },
            )}
          >
            <div
              className="flex flex-col gap-4"
              style={{
                ...flexChildStyle,
                alignItems,
                textAlign,
                order: !isStacked && d.layoutMode === "media-left" ? 2 : 1,
              }}
            >
              {text("eyebrow") && (
                <InlineEditableText
                  as="span"
                  value={text("eyebrow")}
                  onChange={(v) => onFieldChange("eyebrow", v)}
                  isBlockSelected={isSelected}
                  onEditingChange={onEditingChange}
                  className="text-[12px] font-bold tracking-[0.06em] uppercase"
                  style={{ color: d.accentColor }}
                />
              )}
              <InlineEditableText
                as="h1"
                value={text("title")}
                onChange={(v) => onFieldChange("title", v)}
                isBlockSelected={isSelected}
                onEditingChange={onEditingChange}
                multiline
                className="sc-heading"
                style={headingStyle}
              />
              <InlineEditableText
                as="p"
                value={text("subtitle")}
                onChange={(v) => onFieldChange("subtitle", v)}
                isBlockSelected={isSelected}
                onEditingChange={onEditingChange}
                multiline
                className="max-w-[56ch]"
                style={{ opacity: 0.82 }}
              />
              <div className="flex flex-wrap gap-3 pt-2" style={{ justifyContent: alignItems }}>
                <span className="sc-btn" style={buttonStyle}>{text("ctaLabel")}</span>
                {text("ctaSecondary") && <span style={outlineButtonStyle}>{text("ctaSecondary")}</span>}
              </div>
            </div>

            {block.media?.image && (
              <div
                style={{
                  ...flexChildStyle,
                  order: !isStacked && d.layoutMode === "media-left" ? 1 : 2,
                  borderRadius: d.cardRadius === 9999 ? "9999px" : `${d.cardRadius}px`,
                  overflow: "hidden",
                  border: `1px solid ${d.textColor}1a`,
                }}
              >
                <img
                  src={block.media.image}
                  alt={block.media.imageAlt?.[locale] ?? ""}
                  width={960}
                  height={640}
                  className="w-full h-auto block aspect-[3/2] object-cover"
                />
              </div>
            )}
          </div>
        )}

        {block.type === "split" && (
          <div
            className="sc-layout"
            style={getLayoutStyle(isStacked ? "1fr" : "1fr 1fr", {
              gap: `${d.gap + 12}px`,
            })}
          >
            {block.media?.image && (
              <figure
                className="m-0"
                style={{ ...flexChildStyle, order: !isStacked && d.layoutMode === "media-left" ? 1 : 2 }}
              >
                <img
                  src={block.media.image}
                  alt={block.media.imageAlt?.[locale] ?? ""}
                  width={960}
                  height={640}
                  className="w-full h-auto block aspect-[3/2] object-cover"
                  style={{
                    borderRadius: d.cardRadius === 9999 ? "9999px" : `${d.cardRadius}px`,
                    border: `1px solid ${d.textColor}1a`,
                  }}
                />
                {text("caption") && (
                  <figcaption className="text-[12px] mt-2" style={{ opacity: 0.68 }}>
                    {text("caption")}
                  </figcaption>
                )}
              </figure>
            )}
            <div
              className="flex flex-col gap-3.5"
              style={{
                alignItems,
                textAlign,
                order: !isStacked && d.layoutMode === "media-left" ? 2 : 1,
              }}
            >
              {text("eyebrow") && (
                <InlineEditableText
                  as="span"
                  value={text("eyebrow")}
                  onChange={(v) => onFieldChange("eyebrow", v)}
                  isBlockSelected={isSelected}
                  onEditingChange={onEditingChange}
                  className="text-[12px] font-bold tracking-[0.05em] uppercase"
                  style={{ color: d.accentColor }}
                />
              )}
              <InlineEditableText
                as="h2"
                value={text("title")}
                onChange={(v) => onFieldChange("title", v)}
                isBlockSelected={isSelected}
                onEditingChange={onEditingChange}
                multiline
                className="sc-heading"
                style={headingStyle}
              />
              <InlineEditableText
                as="p"
                value={text("body")}
                onChange={(v) => onFieldChange("body", v)}
                isBlockSelected={isSelected}
                onEditingChange={onEditingChange}
                multiline
                style={{ opacity: 0.85 }}
              />
              {text("ctaLabel") && (
                <div className="pt-1">
                  <span className="sc-btn" style={buttonStyle}>{text("ctaLabel")}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {block.type === "features" && (
          <div className="space-y-7">
            <div className="flex flex-col gap-2" style={{ alignItems, textAlign }}>
              {text("eyebrow") && (
                <span className="text-[12px] font-bold uppercase tracking-[0.05em]" style={{ color: d.accentColor }}>
                  {text("eyebrow")}
                </span>
              )}
              <InlineEditableText
                as="h2"
                value={text("title")}
                onChange={(v) => onFieldChange("title", v)}
                isBlockSelected={isSelected}
                onEditingChange={onEditingChange}
                style={headingStyle}
              />
            </div>
            <div
              className="sc-layout sc-grid"
              style={getLayoutStyle(`repeat(${effectiveCols}, minmax(0, 1fr))`)}
            >
              {[1, 2, 3, 4].map((idx) => {
                const titleKey = `item${idx}Title`;
                const textKey = `item${idx}Text`;
                if (!text(titleKey) && idx > 3) return null;
                return (
                  <article
                    key={idx}
                    className="sc-card p-5 flex flex-col gap-2"
                    style={{
                      ...cardStyle,
                      ...flexChildStyle,
                      backgroundColor: isDarkSurface ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.7)",
                    }}
                  >
                    <span className="font-mono text-[11px] font-semibold" style={{ color: d.accentColor }}>
                      0{idx}
                    </span>
                    <InlineEditableText
                      as="h3"
                      value={text(titleKey)}
                      onChange={(v) => onFieldChange(titleKey, v)}
                      isBlockSelected={isSelected}
                      onEditingChange={onEditingChange}
                      className="text-[18px] font-bold leading-snug"
                      style={{ fontFamily: headingFamily }}
                    />
                    <InlineEditableText
                      as="p"
                      value={text(textKey)}
                      onChange={(v) => onFieldChange(textKey, v)}
                      isBlockSelected={isSelected}
                      onEditingChange={onEditingChange}
                      multiline
                      className="text-[14px]"
                      style={{ opacity: 0.78 }}
                    />
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {block.type === "metrics" && (
          <div className="space-y-6">
            <InlineEditableText
              as="h2"
              value={text("title")}
              onChange={(v) => onFieldChange("title", v)}
              isBlockSelected={isSelected}
              onEditingChange={onEditingChange}
              style={{ ...headingStyle, fontSize: `${Math.min(d.headingSize, 32)}px`, textAlign }}
            />
            <div
              className="sc-layout border-t pt-6"
              style={getLayoutStyle(`repeat(${effectiveCols}, minmax(0, 1fr))`, {
                borderColor: `${d.textColor}24`,
              })}
            >
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="flex flex-col gap-1" style={{ ...flexChildStyle, textAlign }}>
                  <InlineEditableText
                    as="span"
                    value={text(`metric${idx}Value`)}
                    onChange={(v) => onFieldChange(`metric${idx}Value`, v)}
                    isBlockSelected={isSelected}
                    onEditingChange={onEditingChange}
                    className="font-mono text-[34px] font-semibold tracking-tight tabular-nums"
                    style={{ color: d.accentColor }}
                  />
                  <InlineEditableText
                    as="span"
                    value={text(`metric${idx}Label`)}
                    onChange={(v) => onFieldChange(`metric${idx}Label`, v)}
                    isBlockSelected={isSelected}
                    onEditingChange={onEditingChange}
                    className="text-[13px]"
                    style={{ opacity: 0.78 }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {block.type === "pricing" && (
          <div className="space-y-7">
            <div className="flex flex-col gap-2" style={{ alignItems, textAlign }}>
              {text("eyebrow") && (
                <span className="text-[12px] font-bold uppercase tracking-[0.05em]" style={{ color: d.accentColor }}>
                  {text("eyebrow")}
                </span>
              )}
              <InlineEditableText
                as="h2"
                value={text("title")}
                onChange={(v) => onFieldChange("title", v)}
                isBlockSelected={isSelected}
                onEditingChange={onEditingChange}
                style={headingStyle}
              />
            </div>
            <div
              className="sc-layout"
              style={getLayoutStyle(
                breakpoint === "mobile" ? "1fr" : "repeat(2, minmax(0, 1fr))",
              )}
            >
              {[1, 2].map((idx) => (
                <div
                  key={idx}
                  className="p-6 flex flex-col justify-between gap-5"
                  style={{
                    ...cardStyle,
                    ...flexChildStyle,
                    borderColor: idx === 2 ? d.accentColor : `${d.textColor}22`,
                    borderWidth: idx === 2 ? "2px" : "1px",
                  }}
                >
                  <div className="space-y-3">
                    <InlineEditableText
                      as="h3"
                      value={text(`plan${idx}Name`)}
                      onChange={(v) => onFieldChange(`plan${idx}Name`, v)}
                      isBlockSelected={isSelected}
                      onEditingChange={onEditingChange}
                      className="text-[20px] font-bold"
                      style={{ fontFamily: headingFamily }}
                    />
                    <div
                      className="font-mono text-[28px] font-semibold tabular-nums"
                      style={{ color: idx === 2 ? d.accentColor : d.textColor }}
                    >
                      {text(`plan${idx}Price`)}
                    </div>
                    <InlineEditableText
                      as="p"
                      value={text(`plan${idx}Desc`)}
                      onChange={(v) => onFieldChange(`plan${idx}Desc`, v)}
                      isBlockSelected={isSelected}
                      onEditingChange={onEditingChange}
                      multiline
                      className="text-[14px]"
                      style={{ opacity: 0.8 }}
                    />
                  </div>
                  <div>
                    <span style={idx === 2 ? buttonStyle : outlineButtonStyle}>{text("ctaLabel")}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {block.type === "feed" && (
          <div className="space-y-6">
            <div className="flex flex-col gap-2" style={{ alignItems, textAlign }}>
              {text("eyebrow") && (
                <span className="text-[12px] font-bold uppercase tracking-[0.05em]" style={{ color: d.accentColor }}>
                  {text("eyebrow")}
                </span>
              )}
              <InlineEditableText
                as="h2"
                value={text("title")}
                onChange={(v) => onFieldChange("title", v)}
                isBlockSelected={isSelected}
                onEditingChange={onEditingChange}
                style={headingStyle}
              />
              {text("subtitle") && (
                <InlineEditableText
                  as="p"
                  value={text("subtitle")}
                  onChange={(v) => onFieldChange("subtitle", v)}
                  isBlockSelected={isSelected}
                  onEditingChange={onEditingChange}
                  multiline
                  style={{ opacity: 0.78 }}
                />
              )}
            </div>

            {/* Живая фильтрация категорий */}
            <div className="flex flex-wrap gap-2" style={{ justifyContent: alignItems }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveCategoryId("all");
                }}
                className="px-3 py-1.5 text-[12px] font-bold border transition-colors"
                style={{
                  borderRadius: d.buttonRadius === 9999 ? "9999px" : `${d.buttonRadius}px`,
                  backgroundColor: activeCategoryId === "all" ? d.accentColor : "transparent",
                  borderColor: activeCategoryId === "all" ? d.accentColor : `${d.textColor}2b`,
                  color: activeCategoryId === "all" ? "#fffdfb" : d.textColor,
                }}
              >
                {locale === "ru" ? "Все" : "Barchasi"}
              </button>
              {categories.map((cat) => {
                const active = activeCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveCategoryId(cat.id);
                    }}
                    className="px-3 py-1.5 text-[12px] font-bold border transition-colors"
                    style={{
                      borderRadius: d.buttonRadius === 9999 ? "9999px" : `${d.buttonRadius}px`,
                      backgroundColor: active ? d.accentColor : "transparent",
                      borderColor: active ? d.accentColor : `${d.textColor}2b`,
                      color: active ? "#fffdfb" : d.textColor,
                    }}
                  >
                    {cat.name[locale] || cat.name.ru}
                  </button>
                );
              })}
            </div>

            <div
              className="sc-layout sc-grid"
              style={getLayoutStyle(`repeat(${effectiveCols}, minmax(0, 1fr))`)}
            >
              {filteredItems.map((item) => {
                const cat = categories.find((x) => x.id === item.categoryId);
                return (
                  <article
                    key={item.id}
                    className="sc-card overflow-hidden flex flex-col"
                    style={{
                      ...cardStyle,
                      ...flexChildStyle,
                      backgroundColor: isDarkSurface ? "rgba(255,255,255,0.04)" : "#ffffff",
                    }}
                  >
                    {item.image && (
                      <div className="relative aspect-[3/2] bg-[#e5e0d8] overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title[locale] || item.title.ru}
                          width={640}
                          height={426}
                          className="w-full h-full object-cover"
                        />
                        {item.badge?.[locale] && (
                          <span
                            className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-bold rounded-[3px]"
                            style={{ backgroundColor: d.accentColor, color: "#fffdfb" }}
                          >
                            {item.badge[locale]}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-4 flex-1 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-[11px]" style={{ opacity: 0.68 }}>
                        <span className="font-bold uppercase tracking-[0.04em]">
                          {cat ? cat.name[locale] || cat.name.ru : ""}
                        </span>
                        <span className="font-mono tabular-nums">{item.publishedAt}</span>
                      </div>
                      <h3
                        className="text-[16px] font-bold leading-snug"
                        style={{ fontFamily: headingFamily }}
                      >
                        {item.title[locale] || item.title.ru}
                      </h3>
                      <p className="text-[13px] flex-1" style={{ opacity: 0.78 }}>
                        {item.excerpt[locale] || item.excerpt.ru}
                      </p>
                      {item.kind === "product" && typeof item.priceUzs === "number" && (
                        <div
                          className="pt-2 border-t font-mono text-[15px] font-semibold tabular-nums"
                          style={{ borderColor: `${d.textColor}18`, color: d.accentColor }}
                        >
                          {formatUzs(item.priceUzs)}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {block.type === "cta" && (
          <div className="flex flex-col gap-4" style={{ alignItems, textAlign }}>
            {text("eyebrow") && (
              <span className="text-[12px] font-bold uppercase tracking-[0.06em]" style={{ color: d.accentColor }}>
                {text("eyebrow")}
              </span>
            )}
            <InlineEditableText
              as="h2"
              value={text("title")}
              onChange={(v) => onFieldChange("title", v)}
              isBlockSelected={isSelected}
              onEditingChange={onEditingChange}
              multiline
              className="max-w-[26ch]"
              style={headingStyle}
            />
            <InlineEditableText
              as="p"
              value={text("subtitle")}
              onChange={(v) => onFieldChange("subtitle", v)}
              isBlockSelected={isSelected}
              onEditingChange={onEditingChange}
              multiline
              className="max-w-[54ch]"
              style={{ opacity: 0.82 }}
            />
            <div className="pt-1 flex flex-wrap items-center gap-4" style={{ justifyContent: alignItems }}>
              <span style={buttonStyle}>{text("ctaLabel")}</span>
              {text("note") && (
                <span className="text-[12px]" style={{ opacity: 0.7 }}>
                  {text("note")}
                </span>
              )}
            </div>
          </div>
        )}

        {block.type === "text" && (
          <div className="flex flex-col gap-3" style={{ alignItems, textAlign }}>
            <InlineEditableText
              as="h2"
              value={text("title")}
              onChange={(v) => onFieldChange("title", v)}
              isBlockSelected={isSelected}
              onEditingChange={onEditingChange}
              style={headingStyle}
            />
            <InlineEditableText
              as="p"
              value={text("body")}
              onChange={(v) => onFieldChange("body", v)}
              isBlockSelected={isSelected}
              onEditingChange={onEditingChange}
              multiline
              style={{ opacity: 0.86 }}
            />
          </div>
        )}

        {block.type === "chrome" && block.chromeMeta && (
          <div
            data-chrome-scope={chromeScopeId}
            className={block.chromeMeta.adaptToPalette ? "sc-adapt-palette" : undefined}
          >
            {chromeCss && <style dangerouslySetInnerHTML={{ __html: chromeCss }} />}
            <div dangerouslySetInnerHTML={{ __html: chromeHtml }} />
          </div>
        )}

        {block.type === "footer" && (
          <div
            className="sc-layout"
            style={
              d.displayMode === "auto"
                ? {
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: `${d.gap}px`,
                  }
                : getLayoutStyle(`repeat(${effectiveCols}, minmax(0, 1fr))`)
            }
          >
            <div className="space-y-1">
              <div className="text-[16px] font-bold" style={{ fontFamily: headingFamily }}>
                {text("brand")}
              </div>
              <div className="text-[13px]" style={{ opacity: 0.76 }}>
                {text("address")}
              </div>
            </div>
            <div className="flex flex-col sm:items-end gap-1 text-[13px] font-mono tabular-nums">
              <span>{text("phone")}</span>
              <span style={{ opacity: 0.8 }}>{text("email")}</span>
              <span className="text-[11px] font-sans" style={{ opacity: 0.6 }}>
                {text("copyright")}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* DevTools-подсветка padding и min-height внутри самой секции */}
      {isSelected &&
        (spacingHighlight === "paddingTop" ||
          spacingHighlight === "paddingBottom" ||
          spacingHighlight === "paddingX" ||
          spacingHighlight === "minHeight" ||
          spacingHighlight === "all") && (
          <div
            data-testid="devtools-box-overlay"
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-30"
          >
            {/* Контур контент-области */}
            <div
              className="absolute border border-dashed border-[#3b82f6]/80"
              style={{
                top: `${d.paddingTop}px`,
                bottom: `${d.paddingBottom}px`,
                left: `${d.paddingX}px`,
                right: `${d.paddingX}px`,
              }}
            />

            {(spacingHighlight === "paddingTop" || spacingHighlight === "all") && (
              <div
                className="absolute left-0 right-0 top-0 flex items-center justify-center"
                style={{
                  height: `${Math.max(d.paddingTop, 2)}px`,
                  backgroundImage:
                    "repeating-linear-gradient(135deg, rgba(147,196,125,0.42) 0 5px, rgba(147,196,125,0.18) 5px 10px)",
                  borderBottom: "1px dashed #4a8a35",
                }}
              >
                <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#bbf7d0] px-1.5 py-0.5 rounded-[3px] shadow whitespace-nowrap">
                  padding-top: {d.paddingTop}px
                </span>
              </div>
            )}

            {(spacingHighlight === "paddingBottom" || spacingHighlight === "all") && (
              <div
                className="absolute left-0 right-0 bottom-0 flex items-center justify-center"
                style={{
                  height: `${Math.max(d.paddingBottom, 2)}px`,
                  backgroundImage:
                    "repeating-linear-gradient(135deg, rgba(147,196,125,0.42) 0 5px, rgba(147,196,125,0.18) 5px 10px)",
                  borderTop: "1px dashed #4a8a35",
                }}
              >
                <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#bbf7d0] px-1.5 py-0.5 rounded-[3px] shadow whitespace-nowrap">
                  padding-bottom: {d.paddingBottom}px
                </span>
              </div>
            )}

            {(spacingHighlight === "paddingX" || spacingHighlight === "all") && (
              <>
                <div
                  className="absolute top-0 bottom-0 left-0 flex items-center justify-center"
                  style={{
                    width: `${Math.max(d.paddingX, 2)}px`,
                    backgroundImage:
                      "repeating-linear-gradient(135deg, rgba(147,196,125,0.42) 0 5px, rgba(147,196,125,0.18) 5px 10px)",
                    borderRight: "1px dashed #4a8a35",
                  }}
                >
                  <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#bbf7d0] px-1 py-0.5 rounded-[3px] shadow whitespace-nowrap">
                    {d.paddingX}px
                  </span>
                </div>
                <div
                  className="absolute top-0 bottom-0 right-0 flex items-center justify-center"
                  style={{
                    width: `${Math.max(d.paddingX, 2)}px`,
                    backgroundImage:
                      "repeating-linear-gradient(135deg, rgba(147,196,125,0.42) 0 5px, rgba(147,196,125,0.18) 5px 10px)",
                    borderLeft: "1px dashed #4a8a35",
                  }}
                >
                  <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#bbf7d0] px-1 py-0.5 rounded-[3px] shadow whitespace-nowrap">
                    {d.paddingX}px
                  </span>
                </div>
              </>
            )}

            {spacingHighlight === "minHeight" && (
              <div className="absolute right-3 top-0 bottom-0 flex flex-col items-center">
                <span className="w-3 h-px bg-[#2b6cb0]" />
                <span className="w-px flex-1 bg-[#2b6cb0]" />
                <span className="my-1 font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#bfdbfe] px-1.5 py-0.5 rounded-[3px] shadow whitespace-nowrap">
                  min-height: {d.minHeight}px
                </span>
                <span className="w-px flex-1 bg-[#2b6cb0]" />
                <span className="w-3 h-px bg-[#2b6cb0]" />
              </div>
            )}
          </div>
        )}
    </section>
  );
}

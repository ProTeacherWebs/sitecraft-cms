import type {
  BlockDesignBase,
  BlockInstance,
  RadiusPreset,
  ShadowPreset,
  SiteBrand,
  SitePage,
} from "@/types/sitecraft";

export const SHADOW_CSS_MAP: Record<ShadowPreset, string> = {
  none: "none",
  sm: "0 1px 3px rgba(0, 0, 0, 0.08)",
  md: "0 4px 12px rgba(0, 0, 0, 0.12)",
  lg: "0 10px 28px rgba(0, 0, 0, 0.16)",
  xl: "0 20px 44px rgba(0, 0, 0, 0.22)",
};

export const RADIUS_PRESETS: RadiusPreset[] = [0, 4, 8, 12, 16, 24, 9999];

export const SPACING_PRESETS: Array<{
  id: "compact" | "standard" | "spacious" | "zero";
  patch: Pick<
    BlockDesignBase,
    "paddingTop" | "paddingBottom" | "paddingX" | "marginTop" | "marginBottom"
  >;
}> = [
  {
    id: "compact",
    patch: { paddingTop: 28, paddingBottom: 28, paddingX: 20, marginTop: 0, marginBottom: 0 },
  },
  {
    id: "standard",
    patch: { paddingTop: 56, paddingBottom: 56, paddingX: 32, marginTop: 0, marginBottom: 0 },
  },
  {
    id: "spacious",
    patch: { paddingTop: 96, paddingBottom: 96, paddingX: 48, marginTop: 12, marginBottom: 12 },
  },
  {
    id: "zero",
    patch: { paddingTop: 0, paddingBottom: 0, paddingX: 0, marginTop: 0, marginBottom: 0 },
  },
];

export const SURFACE_THEME_OPTIONS: Array<BlockDesignBase["surfaceTheme"]> = [
  "light",
  "muted",
  "dark",
  "brand",
  "custom",
];

export function getSurfaceThemePatch(
  theme: BlockDesignBase["surfaceTheme"],
  brand: SiteBrand,
): Partial<BlockDesignBase> {
  switch (theme) {
    case "light":
      return {
        surfaceTheme: "light",
        gradientEnabled: false,
        backgroundColor: "#ffffff",
        textColor: brand.ink,
        accentColor: brand.accent,
      };
    case "muted":
      return {
        surfaceTheme: "muted",
        gradientEnabled: false,
        backgroundColor: brand.surface,
        textColor: brand.ink,
        accentColor: brand.accent,
      };
    case "dark":
      return {
        surfaceTheme: "dark",
        gradientEnabled: false,
        backgroundColor: "#181715",
        textColor: "#f3efe8",
        accentColor: brand.accent,
      };
    case "brand":
      return {
        surfaceTheme: "brand",
        gradientEnabled: false,
        backgroundColor: brand.primary,
        textColor: "#f7f4ee",
        accentColor: brand.accent,
      };
    case "custom":
      return {
        surfaceTheme: "custom",
      };
  }
}

export function resolveHeadingFontFamily(
  headingFont: BlockDesignBase["headingFont"] | undefined,
  brand: SiteBrand,
): string {
  if (headingFont === "serif") return "var(--font-serif), Georgia, serif";
  if (headingFont === "sans") return "var(--font-display), var(--font-sans), sans-serif";
  if (headingFont === "mono") return "var(--font-mono), monospace";
  return brand.headingFont;
}

function formatRadius(value: RadiusPreset): string {
  return value === 9999 ? "9999px" : `${value}px`;
}

export function buildBlockCssRules(
  selector: string,
  d: Partial<BlockDesignBase>,
  brand: SiteBrand,
  isOverride = false,
): string {
  const sectionDecls: string[] = [];
  const containerDecls: string[] = [];
  const headingDecls: string[] = [];
  const cardDecls: string[] = [];
  const btnDecls: string[] = [];
  const gridDecls: string[] = [];
  const overlayDecls: string[] = [];

  if (d.blockWidthPct !== undefined) sectionDecls.push(`width: ${d.blockWidthPct}%;`);
  if (d.marginTop !== undefined) sectionDecls.push(`margin-top: ${d.marginTop}px;`);
  if (d.marginBottom !== undefined) sectionDecls.push(`margin-bottom: ${d.marginBottom}px;`);
  if (!isOverride && (d.marginTop !== undefined || d.marginBottom !== undefined || d.blockWidthPct !== undefined)) {
    sectionDecls.push("margin-left: auto;", "margin-right: auto;");
  }
  if (d.paddingTop !== undefined) sectionDecls.push(`padding-top: ${d.paddingTop}px;`);
  if (d.paddingBottom !== undefined) sectionDecls.push(`padding-bottom: ${d.paddingBottom}px;`);
  if (d.paddingX !== undefined) {
    sectionDecls.push(`padding-left: ${d.paddingX}px;`, `padding-right: ${d.paddingX}px;`);
  }
  if (d.minHeight !== undefined && (d.minHeight > 0 || isOverride)) {
    sectionDecls.push(`min-height: ${d.minHeight > 0 ? `${d.minHeight}px` : "auto"};`);
  }

  if (d.gradientEnabled && d.gradientFrom && d.gradientTo) {
    const angle = d.gradientAngle ?? 135;
    sectionDecls.push(`background: linear-gradient(${angle}deg, ${d.gradientFrom}, ${d.gradientTo});`);
  } else if (d.gradientEnabled === false && d.backgroundColor) {
    sectionDecls.push(`background: ${d.backgroundColor};`);
  } else if (d.backgroundColor) {
    sectionDecls.push(`background-color: ${d.backgroundColor};`);
  }

  if (d.textColor) sectionDecls.push(`color: ${d.textColor};`);
  if (d.blockRadius !== undefined) sectionDecls.push(`border-radius: ${formatRadius(d.blockRadius)};`);
  if (d.borderWidth !== undefined) {
    sectionDecls.push(
      d.borderWidth > 0
        ? `border: ${d.borderWidth}px solid ${d.borderColor ?? "#d6d0c4"};`
        : "border: none;",
    );
  }
  if (d.shadow !== undefined) sectionDecls.push(`box-shadow: ${SHADOW_CSS_MAP[d.shadow]};`);
  if (d.opacity !== undefined) sectionDecls.push(`opacity: ${d.opacity};`);
  if (d.verticalAlign !== undefined) {
    const map = { start: "flex-start", center: "center", end: "flex-end" };
    sectionDecls.push(`justify-content: ${map[d.verticalAlign]};`);
  }
  if (d.bodySize !== undefined) sectionDecls.push(`font-size: ${d.bodySize}px;`);
  if (d.lineHeight !== undefined) sectionDecls.push(`line-height: ${d.lineHeight};`);

  if (d.containerMaxWidth !== undefined) {
    containerDecls.push(`max-width: ${d.containerMaxWidth}px;`);
  }

  if (d.headingFont !== undefined) {
    headingDecls.push(`font-family: ${resolveHeadingFontFamily(d.headingFont, brand)};`);
  }
  if (d.headingSize !== undefined) headingDecls.push(`font-size: ${d.headingSize}px;`);
  if (d.headingWeight !== undefined) headingDecls.push(`font-weight: ${d.headingWeight};`);
  if (d.letterSpacing !== undefined) headingDecls.push(`letter-spacing: ${d.letterSpacing}em;`);

  if (d.cardRadius !== undefined) cardDecls.push(`border-radius: ${formatRadius(d.cardRadius)};`);

  if (d.buttonRadius !== undefined) btnDecls.push(`border-radius: ${formatRadius(d.buttonRadius)};`);
  if (d.accentColor) btnDecls.push(`background-color: ${d.accentColor};`);

  if (d.columns !== undefined) {
    gridDecls.push(`grid-template-columns: repeat(${d.columns}, minmax(0, 1fr));`);
  }
  if (d.gap !== undefined) gridDecls.push(`gap: ${d.gap}px;`);

  if (d.backgroundOverlay !== undefined) {
    overlayDecls.push(`opacity: ${d.backgroundOverlay};`);
  }

  const chunks: string[] = [];
  if (sectionDecls.length) chunks.push(`${selector} {\n  ${sectionDecls.join("\n  ")}\n}`);
  if (containerDecls.length) chunks.push(`${selector} .sc-container {\n  ${containerDecls.join("\n  ")}\n}`);
  if (headingDecls.length) chunks.push(`${selector} .sc-heading {\n  ${headingDecls.join("\n  ")}\n}`);
  if (cardDecls.length) chunks.push(`${selector} .sc-card {\n  ${cardDecls.join("\n  ")}\n}`);
  if (btnDecls.length) chunks.push(`${selector} .sc-btn {\n  ${btnDecls.join("\n  ")}\n}`);
  if (gridDecls.length) chunks.push(`${selector} .sc-grid {\n  ${gridDecls.join("\n  ")}\n}`);
  if (overlayDecls.length) chunks.push(`${selector} .sc-bg-overlay {\n  ${overlayDecls.join("\n  ")}\n}`);

  return chunks.join("\n");
}

function indentCss(css: string, spaces = 2): string {
  const pad = " ".repeat(spaces);
  return css
    .split("\n")
    .map((line) => (line.trim().length > 0 ? `${pad}${line}` : ""))
    .join("\n");
}

export function generateBlockStylesheet(block: BlockInstance, brand: SiteBrand): string {
  const selector = `[data-block-id="${block.id}"]`;
  const { responsive, ...base } = block.design;
  const parts: string[] = [buildBlockCssRules(selector, base, brand, false)];

  const tablet = responsive?.tablet;
  if (tablet && Object.keys(tablet).length > 0) {
    const tabletCss = buildBlockCssRules(selector, tablet, brand, true);
    if (tabletCss) {
      parts.push(`@media (max-width: 1024px) {\n${indentCss(tabletCss)}\n}`);
    }
  }

  const mobile = responsive?.mobile;
  if (mobile && Object.keys(mobile).length > 0) {
    const mobileCss = buildBlockCssRules(selector, mobile, brand, true);
    if (mobileCss) {
      parts.push(`@media (max-width: 768px) {\n${indentCss(mobileCss)}\n}`);
    }
  }

  return parts.filter(Boolean).join("\n\n");
}

export function generateProjectCss(pages: SitePage[], brand: SiteBrand): string {
  const blocksCss = pages
    .flatMap((page) => page.blocks)
    .map((block) => generateBlockStylesheet(block, brand))
    .filter(Boolean)
    .join("\n\n");

  return [
    `:root {`,
    `  --sc-primary: ${brand.primary};`,
    `  --sc-accent: ${brand.accent};`,
    `  --sc-surface: ${brand.surface};`,
    `  --sc-ink: ${brand.ink};`,
    `}`,
    blocksCss,
  ]
    .filter(Boolean)
    .join("\n\n");
}

import type { SiteBrand } from "@/types/sitecraft";

const COLORS: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
  transparent: "transparent",
  "slate-50": "#f8fafc",
  "slate-100": "#f1f5f9",
  "slate-200": "#e2e8f0",
  "slate-300": "#cbd5e1",
  "slate-400": "#94a3b8",
  "slate-500": "#64748b",
  "slate-600": "#475569",
  "slate-700": "#334155",
  "slate-800": "#1e293b",
  "slate-900": "#0f172a",
  "slate-950": "#020617",
  "gray-50": "#f9fafb",
  "gray-100": "#f3f4f6",
  "gray-200": "#e5e7eb",
  "gray-300": "#d1d5db",
  "gray-400": "#9ca3af",
  "gray-500": "#6b7280",
  "gray-600": "#4b5563",
  "gray-700": "#374151",
  "gray-800": "#1f2937",
  "gray-900": "#111827",
  "neutral-50": "#fafafa",
  "neutral-100": "#f5f5f5",
  "neutral-200": "#e5e5e5",
  "neutral-300": "#d4d4d4",
  "neutral-400": "#a3a3a3",
  "neutral-500": "#737373",
  "neutral-600": "#525252",
  "neutral-700": "#404040",
  "neutral-800": "#262626",
  "neutral-900": "#171717",
  "stone-50": "#fafaf9",
  "stone-100": "#f5f5f4",
  "stone-200": "#e7e5e4",
  "stone-300": "#d6d3d1",
  "stone-400": "#a8a29e",
  "stone-500": "#78716c",
  "stone-600": "#57534e",
  "stone-700": "#44403c",
  "stone-800": "#292524",
  "stone-900": "#1c1917",
  "red-500": "#ef4444",
  "red-600": "#dc2626",
  "red-700": "#b91c1c",
  "orange-500": "#f97316",
  "orange-600": "#ea580c",
  "orange-700": "#c2410c",
  "amber-100": "#fef3c7",
  "amber-500": "#f59e0b",
  "amber-600": "#d97706",
  "emerald-50": "#ecfdf5",
  "emerald-500": "#10b981",
  "emerald-600": "#059669",
  "emerald-700": "#047857",
  "teal-600": "#0d9488",
  "teal-700": "#0f766e",
  "blue-50": "#eff6ff",
  "blue-100": "#dbeafe",
  "blue-500": "#3b82f6",
  "blue-600": "#2563eb",
  "blue-700": "#1d4ed8",
  "indigo-50": "#eef2ff",
  "indigo-500": "#6366f1",
  "indigo-600": "#4f46e5",
  "indigo-700": "#4338ca",
  "violet-600": "#7c3aed",
  "purple-600": "#9333ea",
  "rose-600": "#e11d48",
};

const SPACING: Record<string, string> = {
  "0": "0px",
  "0.5": "0.125rem",
  "1": "0.25rem",
  "1.5": "0.375rem",
  "2": "0.5rem",
  "2.5": "0.625rem",
  "3": "0.75rem",
  "3.5": "0.875rem",
  "4": "1rem",
  "5": "1.25rem",
  "6": "1.5rem",
  "7": "1.75rem",
  "8": "2rem",
  "9": "2.25rem",
  "10": "2.5rem",
  "11": "2.75rem",
  "12": "3rem",
  "14": "3.5rem",
  "16": "4rem",
  "20": "5rem",
  "24": "6rem",
  "28": "7rem",
  "32": "8rem",
  "36": "9rem",
  "40": "10rem",
  "44": "11rem",
  "48": "12rem",
  "56": "14rem",
  "64": "16rem",
  "72": "18rem",
  "80": "20rem",
  "96": "24rem",
  px: "1px",
  full: "100%",
  auto: "auto",
};

const MAX_W: Record<string, string> = {
  xs: "20rem",
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
  "3xl": "48rem",
  "4xl": "56rem",
  "5xl": "64rem",
  "6xl": "72rem",
  "7xl": "80rem",
  full: "100%",
  none: "none",
  prose: "65ch",
};

const FONT_SIZE: Record<string, [string, string]> = {
  xs: ["0.75rem", "1rem"],
  sm: ["0.875rem", "1.25rem"],
  base: ["1rem", "1.5rem"],
  lg: ["1.125rem", "1.75rem"],
  xl: ["1.25rem", "1.75rem"],
  "2xl": ["1.5rem", "2rem"],
  "3xl": ["1.875rem", "2.25rem"],
  "4xl": ["2.25rem", "2.5rem"],
  "5xl": ["3rem", "1.08"],
  "6xl": ["3.75rem", "1.05"],
};

const FONT_WEIGHT: Record<string, string> = {
  light: "300",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
};

const RADIUS: Record<string, string> = {
  "": "0.25rem",
  none: "0px",
  sm: "0.125rem",
  md: "0.375rem",
  lg: "0.5rem",
  xl: "0.75rem",
  "2xl": "1rem",
  "3xl": "1.5rem",
  full: "9999px",
};

const SHADOW: Record<string, string> = {
  "": "0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)",
  sm: "0 1px 2px rgba(0,0,0,0.05)",
  md: "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)",
  lg: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
  xl: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
  "2xl": "0 25px 50px -12px rgba(0,0,0,0.25)",
  none: "none",
};

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return hex;
}

function resolveColorToken(token: string): string | null {
  let colorToken = token;
  let alpha: number | null = null;
  const slashIdx = token.lastIndexOf("/");
  if (slashIdx > 0) {
    colorToken = token.slice(0, slashIdx);
    const alphaNum = Number(token.slice(slashIdx + 1));
    if (!Number.isNaN(alphaNum) && alphaNum >= 0 && alphaNum <= 100) {
      alpha = alphaNum / 100;
    }
  }

  let base: string | null = null;
  if (colorToken.startsWith("[") && colorToken.endsWith("]")) {
    base = colorToken.slice(1, -1);
  } else if (COLORS[colorToken]) {
    base = COLORS[colorToken];
  }

  if (!base) return null;
  if (alpha !== null && base.startsWith("#")) {
    return hexToRgba(base, alpha);
  }
  return base;
}

function resolveSpacingToken(token: string): string | null {
  if (token.startsWith("[") && token.endsWith("]")) {
    return token.slice(1, -1).replace(/_/g, " ");
  }
  if (token === "1/2") return "50%";
  if (token === "1/3") return "33.333333%";
  if (token === "2/3") return "66.666667%";
  if (token === "1/4") return "25%";
  if (token === "3/4") return "75%";
  if (token === "screen") return "100vh";
  return SPACING[token] ?? null;
}

function escapeCssSelector(cls: string): string {
  return cls.replace(/([!"#$%&'()*+,./:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}

function compileSingleUtility(util: string): string | null {
  // Layout & Display
  if (util === "flex") return "display: flex;";
  if (util === "inline-flex") return "display: inline-flex;";
  if (util === "grid") return "display: grid;";
  if (util === "block") return "display: block;";
  if (util === "inline-block") return "display: inline-block;";
  if (util === "inline") return "display: inline;";
  if (util === "hidden") return "display: none;";
  if (util === "relative") return "position: relative;";
  if (util === "absolute") return "position: absolute;";
  if (util === "inset-0") return "inset: 0px;";
  if (util === "overflow-hidden") return "overflow: hidden;";
  if (util === "object-cover") return "object-fit: cover;";
  if (util === "object-contain") return "object-fit: contain;";

  // Flex
  if (util === "flex-col") return "flex-direction: column;";
  if (util === "flex-row") return "flex-direction: row;";
  if (util === "flex-wrap") return "flex-wrap: wrap;";
  if (util === "flex-1") return "flex: 1 1 0%;";
  if (util === "shrink-0") return "flex-shrink: 0;";
  if (util === "items-start") return "align-items: flex-start;";
  if (util === "items-center") return "align-items: center;";
  if (util === "items-end") return "align-items: flex-end;";
  if (util === "items-stretch") return "align-items: stretch;";
  if (util === "justify-start") return "justify-content: flex-start;";
  if (util === "justify-center") return "justify-content: center;";
  if (util === "justify-end") return "justify-content: flex-end;";
  if (util === "justify-between") return "justify-content: space-between;";

  // Grid
  const gridColsMatch = util.match(/^grid-cols-(\d+|\[.+\])$/);
  if (gridColsMatch) {
    const val = gridColsMatch[1];
    if (val.startsWith("[")) {
      return `grid-template-columns: ${val.slice(1, -1).replace(/_/g, " ")};`;
    }
    return `grid-template-columns: repeat(${val}, minmax(0, 1fr));`;
  }
  const colSpanMatch = util.match(/^col-span-(\d+)$/);
  if (colSpanMatch) return `grid-column: span ${colSpanMatch[1]} / span ${colSpanMatch[1]};`;

  // Gap
  const gapMatch = util.match(/^gap-(.+)$/);
  if (gapMatch) {
    const v = resolveSpacingToken(gapMatch[1]);
    if (v) return `gap: ${v};`;
  }
  const gapXMatch = util.match(/^gap-x-(.+)$/);
  if (gapXMatch) {
    const v = resolveSpacingToken(gapXMatch[1]);
    if (v) return `column-gap: ${v};`;
  }
  const gapYMatch = util.match(/^gap-y-(.+)$/);
  if (gapYMatch) {
    const v = resolveSpacingToken(gapYMatch[1]);
    if (v) return `row-gap: ${v};`;
  }

  // Padding / Margin
  const spaceMatch = util.match(/^(p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml)-(.+)$/);
  if (spaceMatch) {
    const [, prop, raw] = spaceMatch;
    const isNeg = raw.startsWith("-");
    const v = resolveSpacingToken(isNeg ? raw.slice(1) : raw);
    if (v) {
      const val = isNeg ? `-${v}` : v;
      if (prop === "p") return `padding: ${val};`;
      if (prop === "px") return `padding-left: ${val}; padding-right: ${val};`;
      if (prop === "py") return `padding-top: ${val}; padding-bottom: ${val};`;
      if (prop === "pt") return `padding-top: ${val};`;
      if (prop === "pr") return `padding-right: ${val};`;
      if (prop === "pb") return `padding-bottom: ${val};`;
      if (prop === "pl") return `padding-left: ${val};`;
      if (prop === "m") return `margin: ${val};`;
      if (prop === "mx") return `margin-left: ${val}; margin-right: ${val};`;
      if (prop === "my") return `margin-top: ${val}; margin-bottom: ${val};`;
      if (prop === "mt") return `margin-top: ${val};`;
      if (prop === "mr") return `margin-right: ${val};`;
      if (prop === "mb") return `margin-bottom: ${val};`;
      if (prop === "ml") return `margin-left: ${val};`;
    }
  }

  // Sizing
  const wMatch = util.match(/^w-(.+)$/);
  if (wMatch) {
    const v = resolveSpacingToken(wMatch[1]);
    if (v) return `width: ${v};`;
  }
  const hMatch = util.match(/^h-(.+)$/);
  if (hMatch) {
    const v = resolveSpacingToken(hMatch[1]);
    if (v) return `height: ${v};`;
  }
  const minHMatch = util.match(/^min-h-(.+)$/);
  if (minHMatch) {
    const v = resolveSpacingToken(minHMatch[1]);
    if (v) return `min-height: ${v};`;
  }
  const maxWMatch = util.match(/^max-w-(.+)$/);
  if (maxWMatch) {
    const raw = maxWMatch[1];
    if (raw.startsWith("[") && raw.endsWith("]")) {
      return `max-width: ${raw.slice(1, -1)};`;
    }
    if (MAX_W[raw]) return `max-width: ${MAX_W[raw]};`;
  }

  // Typography
  if (util === "text-left") return "text-align: left;";
  if (util === "text-center") return "text-align: center;";
  if (util === "text-right") return "text-align: right;";
  if (util === "uppercase") return "text-transform: uppercase;";
  if (util === "lowercase") return "text-transform: lowercase;";
  if (util === "capitalize") return "text-transform: capitalize;";
  if (util === "italic") return "font-style: italic;";
  if (util === "underline") return "text-decoration: underline;";
  if (util === "no-underline") return "text-decoration: none;";

  const textMatch = util.match(/^text-(.+)$/);
  if (textMatch) {
    const raw = textMatch[1];
    if (FONT_SIZE[raw]) {
      return `font-size: ${FONT_SIZE[raw][0]}; line-height: ${FONT_SIZE[raw][1]};`;
    }
    if (raw.startsWith("[") && raw.endsWith("]")) {
      const inner = raw.slice(1, -1);
      if (/^#|rgb|hsl/.test(inner)) return `color: ${inner};`;
      return `font-size: ${inner};`;
    }
    const color = resolveColorToken(raw);
    if (color) return `color: ${color};`;
  }

  const fontMatch = util.match(/^font-(.+)$/);
  if (fontMatch && FONT_WEIGHT[fontMatch[1]]) {
    return `font-weight: ${FONT_WEIGHT[fontMatch[1]]};`;
  }

  if (util === "leading-none") return "line-height: 1;";
  if (util === "leading-tight") return "line-height: 1.25;";
  if (util === "leading-snug") return "line-height: 1.375;";
  if (util === "leading-normal") return "line-height: 1.5;";
  if (util === "leading-relaxed") return "line-height: 1.625;";
  if (util === "tracking-tight") return "letter-spacing: -0.025em;";
  if (util === "tracking-wide") return "letter-spacing: 0.025em;";
  if (util === "tracking-wider") return "letter-spacing: 0.05em;";
  if (util === "tracking-widest") return "letter-spacing: 0.1em;";

  // Background
  const bgMatch = util.match(/^bg-(.+)$/);
  if (bgMatch) {
    const raw = bgMatch[1];
    if (raw === "gradient-to-r") return "background-image: linear-gradient(to right, var(--tw-from, #111827), var(--tw-to, #374151));";
    if (raw === "gradient-to-br") return "background-image: linear-gradient(to bottom right, var(--tw-from, #111827), var(--tw-to, #374151));";
    if (raw === "gradient-to-b") return "background-image: linear-gradient(to bottom, var(--tw-from, #111827), var(--tw-to, #374151));";
    const color = resolveColorToken(raw);
    if (color) return `background-color: ${color};`;
  }
  const fromMatch = util.match(/^from-(.+)$/);
  if (fromMatch) {
    const color = resolveColorToken(fromMatch[1]);
    if (color) return `--tw-from: ${color};`;
  }
  const toMatch = util.match(/^to-(.+)$/);
  if (toMatch) {
    const color = resolveColorToken(toMatch[1]);
    if (color) return `--tw-to: ${color};`;
  }

  // Borders
  if (util === "border") return "border-width: 1px; border-style: solid;";
  if (util === "border-0") return "border-width: 0px;";
  if (util === "border-2") return "border-width: 2px; border-style: solid;";
  if (util === "border-4") return "border-width: 4px; border-style: solid;";
  if (util === "border-t") return "border-top-width: 1px; border-top-style: solid;";
  if (util === "border-b") return "border-bottom-width: 1px; border-bottom-style: solid;";
  const borderColorMatch = util.match(/^border-(.+)$/);
  if (borderColorMatch) {
    const color = resolveColorToken(borderColorMatch[1]);
    if (color) return `border-color: ${color};`;
  }

  // Radius
  const roundedMatch = util.match(/^rounded(?:-(.+))?$/);
  if (roundedMatch) {
    const raw = roundedMatch[1] ?? "";
    if (raw.startsWith("[") && raw.endsWith("]")) {
      return `border-radius: ${raw.slice(1, -1)};`;
    }
    if (raw in RADIUS) return `border-radius: ${RADIUS[raw]};`;
  }

  // Shadow
  const shadowMatch = util.match(/^shadow(?:-(.+))?$/);
  if (shadowMatch) {
    const raw = shadowMatch[1] ?? "";
    if (raw in SHADOW) return `box-shadow: ${SHADOW[raw]};`;
  }

  // Opacity
  const opacityMatch = util.match(/^opacity-(\d+)$/);
  if (opacityMatch) {
    return `opacity: ${Number(opacityMatch[1]) / 100};`;
  }

  return null;
}

export function compileTailwindClasses(html: string, scopeSelector: string): string {
  const classSet = new Set<string>();
  const classRegex = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let match: RegExpExecArray | null;
  while ((match = classRegex.exec(html)) !== null) {
    const raw = match[1] ?? match[2] ?? "";
    for (const token of raw.split(/\s+/)) {
      const t = token.trim();
      if (t) classSet.add(t);
    }
  }

  const baseRules: string[] = [];
  const mediaRules: Record<string, string[]> = {
    "640px": [],
    "768px": [],
    "1024px": [],
    "1280px": [],
  };

  for (const fullToken of classSet) {
    const parts = fullToken.split(":");
    const util = parts.pop() ?? "";
    const decl = compileSingleUtility(util);
    if (!decl) continue;

    let pseudo = "";
    let minWidth: string | null = null;
    for (const p of parts) {
      if (p === "hover") pseudo += ":hover";
      else if (p === "focus") pseudo += ":focus";
      else if (p === "sm") minWidth = "640px";
      else if (p === "md") minWidth = "768px";
      else if (p === "lg") minWidth = "1024px";
      else if (p === "xl") minWidth = "1280px";
    }

    const rule = `${scopeSelector} .${escapeCssSelector(fullToken)}${pseudo} { ${decl} }`;
    if (minWidth) {
      mediaRules[minWidth].push(rule);
    } else {
      baseRules.push(rule);
    }
  }

  const chunks = [...baseRules];
  for (const [bp, rules] of Object.entries(mediaRules)) {
    if (rules.length > 0) {
      chunks.push(`@media (min-width: ${bp}) {\n  ${rules.join("\n  ")}\n}`);
    }
  }

  return chunks.join("\n");
}

export function buildPaletteAdaptationCss(scopeSelector: string, brand: SiteBrand): string {
  return [
    `${scopeSelector}.sc-adapt-palette {`,
    `  color: ${brand.ink};`,
    `  font-family: ${brand.bodyFont};`,
    `}`,
    `${scopeSelector}.sc-adapt-palette section,`,
    `${scopeSelector}.sc-adapt-palette article,`,
    `${scopeSelector}.sc-adapt-palette [class*="bg-"] {`,
    `  border-color: ${brand.ink}22 !important;`,
    `}`,
    `${scopeSelector}.sc-adapt-palette > section,`,
    `${scopeSelector}.sc-adapt-palette > div {`,
    `  background: ${brand.surface} !important;`,
    `  background-image: none !important;`,
    `  color: ${brand.ink} !important;`,
    `}`,
    `${scopeSelector}.sc-adapt-palette h1,`,
    `${scopeSelector}.sc-adapt-palette h2,`,
    `${scopeSelector}.sc-adapt-palette h3 {`,
    `  font-family: ${brand.headingFont} !important;`,
    `  color: ${brand.ink} !important;`,
    `}`,
    `${scopeSelector}.sc-adapt-palette p,`,
    `${scopeSelector}.sc-adapt-palette li,`,
    `${scopeSelector}.sc-adapt-palette span {`,
    `  color: inherit;`,
    `}`,
    `${scopeSelector}.sc-adapt-palette a,`,
    `${scopeSelector}.sc-adapt-palette button {`,
    `  background-color: ${brand.accent} !important;`,
    `  border-color: ${brand.accent} !important;`,
    `  color: #fffdfb !important;`,
    `}`,
  ].join("\n");
}

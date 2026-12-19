export type Locale = "ru" | "uz";
export type Breakpoint = "desktop" | "tablet" | "mobile";
export type TemplateId = "news" | "shop" | "business" | "corporate";
export type StudioSection = "editor" | "cms" | "media" | "export";
export type LeftTab = "blocks" | "chrome" | "structure";
export type InspectorTab = "content" | "design";
export type SpacingHighlight =
  | "paddingTop"
  | "paddingBottom"
  | "paddingX"
  | "marginTop"
  | "marginBottom"
  | "gap"
  | "blockWidthPct"
  | "containerMaxWidth"
  | "minHeight"
  | "all"
  | null;

export type BlockCategory =
  | "hero"
  | "features"
  | "pricing"
  | "testimonials"
  | "cta"
  | "footer"
  | "feed"
  | "content"
  | "custom";

export type BlockType =
  | "navbar"
  | "hero"
  | "split"
  | "features"
  | "metrics"
  | "pricing"
  | "feed"
  | "cta"
  | "text"
  | "footer"
  | "chrome";

export type ShadowPreset = "none" | "sm" | "md" | "lg" | "xl";
export type RadiusPreset = 0 | 4 | 8 | 12 | 16 | 24 | 9999;

export interface LocalizedText {
  ru: string;
  uz: string;
}

export interface BlockDesignBase {
  // Макет и размеры
  blockWidthPct: number; // 50..100
  containerMaxWidth: number; // 640..1440
  minHeight: number; // 0..900
  horizontalAlign: "left" | "center" | "right";
  verticalAlign: "start" | "center" | "end";
  layoutMode: "text-left" | "media-left" | "stacked";
  displayMode: "auto" | "flex" | "grid";
  flexDirection: "row" | "column";
  flexWrap: "wrap" | "nowrap";
  justifyContent: "flex-start" | "center" | "flex-end" | "space-between" | "space-around";
  columns: 1 | 2 | 3 | 4;
  gap: number; // 0..64

  // Отступы
  paddingTop: number; // 0..160
  paddingBottom: number; // 0..160
  paddingX: number; // 0..96
  marginTop: number; // 0..120
  marginBottom: number; // 0..120

  // Скругление, рамки и тень
  blockRadius: RadiusPreset;
  cardRadius: RadiusPreset;
  buttonRadius: RadiusPreset;
  borderWidth: number; // 0..8
  borderColor: string;
  shadow: ShadowPreset;
  opacity: number; // 0.2..1

  // Фон и цвета
  surfaceTheme: "light" | "muted" | "dark" | "brand" | "custom";
  backgroundColor: string;
  gradientEnabled: boolean;
  gradientType: "linear" | "radial";
  gradientFrom: string;
  gradientFromPos: number; // 0..100
  gradientMidEnabled: boolean;
  gradientMid: string;
  gradientMidPos: number; // 0..100
  gradientTo: string;
  gradientToPos: number; // 0..100
  gradientAngle: number; // 0..360
  gradientRadialShape: "ellipse" | "circle";
  gradientRadialPosX: number; // 0..100
  gradientRadialPosY: number; // 0..100
  backgroundImage: string;
  backgroundOverlay: number; // 0..0.9
  textColor: string;
  accentColor: string;

  // Типографика
  headingFont: "auto" | "sans" | "serif" | "mono";
  headingSize: number; // 20..72
  bodySize: number; // 12..24
  headingWeight: 400 | 500 | 600 | 700 | 800;
  lineHeight: number; // 1.0..2.0
  letterSpacing: number; // -0.06..0.2
}

export interface BlockDesign extends BlockDesignBase {
  responsive?: {
    tablet?: Partial<BlockDesignBase>;
    mobile?: Partial<BlockDesignBase>;
  };
}

export interface BlockInstance {
  id: string;
  type: BlockType;
  label: LocalizedText;
  hidden: boolean;
  design: BlockDesign;
  content: {
    ru: Record<string, string>;
    uz: Record<string, string>;
  };
  media?: {
    image?: string;
    imageAlt?: LocalizedText;
  };
  chromeMeta?: {
    customBlockId: string;
    sourceUrl: string;
    category: BlockCategory;
    rawHtml: string;
    designPrompt: string;
    adaptToPalette: boolean;
    compiledCss?: string;
  };
}

export interface SitePage {
  id: string;
  slug: string;
  title: LocalizedText;
  blocks: BlockInstance[];
}

export interface CmsCategory {
  id: string;
  slug: string;
  name: LocalizedText;
}

export interface CmsItem {
  id: string;
  slug: string;
  kind: "article" | "product";
  categoryId: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  priceUzs?: number;
  badge?: LocalizedText;
  image?: string;
  publishedAt: string;
}

export interface CustomChromeBlock {
  id: string;
  name: string;
  category: BlockCategory;
  sourceUrl: string;
  sourceDomain: string;
  previewImage?: string;
  html: string;
  designPrompt: string;
  fields: {
    ru: Record<string, string>;
    uz: Record<string, string>;
  };
  createdAt: string;
}

export interface SiteBrand {
  primary: string;
  accent: string;
  surface: string;
  ink: string;
  headingFont: string;
  bodyFont: string;
}

export interface SiteProject {
  id: string;
  templateId: TemplateId;
  name: LocalizedText;
  siteKind: "articles" | "products";
  brand: SiteBrand;
  pages: SitePage[];
  updatedAt: string;
}

export interface TemplateBundle {
  project: SiteProject;
  categories: CmsCategory[];
  items: CmsItem[];
}

export interface MediaAsset {
  filename: string;
  url: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  createdAt: string;
}

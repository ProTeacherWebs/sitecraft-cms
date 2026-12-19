const DANGEROUS_TAGS_WITH_BODY = [
  "script",
  "iframe",
  "object",
  "embed",
  "noscript",
  "style",
  "link",
];

const VOID_DANGEROUS_TAGS = ["meta", "base"];

export function sanitizeChromeHtml(rawHtml: string): string {
  let clean = rawHtml || "";

  for (const tag of DANGEROUS_TAGS_WITH_BODY) {
    const regex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi");
    clean = clean.replace(regex, "");
    const selfClosing = new RegExp(`<${tag}\\b[^>]*\\/?>`, "gi");
    clean = clean.replace(selfClosing, "");
  }

  for (const tag of VOID_DANGEROUS_TAGS) {
    const regex = new RegExp(`<${tag}\\b[^>]*\\/?>`, "gi");
    clean = clean.replace(regex, "");
  }

  // Удаление inline-обработчиков событий on*
  clean = clean.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  // Обезвреживание javascript: и vbscript: в атрибутах
  clean = clean.replace(
    /\s(href|src|action|xlink:href)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html)[^"']*\2/gi,
    ' $1="#"',
  );
  clean = clean.replace(
    /\s(href|src|action|xlink:href)\s*=\s*(?:javascript|vbscript|data:text\/html)[^\s>]+/gi,
    ' $1="#"',
  );

  return clean.trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function extractDataFields(html: string): Record<string, string> {
  const fields: Record<string, string> = {};

  // img с data-field
  const imgRegex = /<img\b([^>]*?)\bdata-field\s*=\s*["']([^"']+)["']([^>]*)>/gi;
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imgRegex.exec(html)) !== null) {
    const attrs = `${imgMatch[1]} ${imgMatch[3]}`;
    const key = imgMatch[2].trim();
    const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']*)["']/i);
    if (key && !(key in fields)) {
      fields[key] = srcMatch ? srcMatch[1] : "";
    }
  }

  // Парные теги с data-field
  const tagRegex = /<([a-z0-9]+)\b[^>]*\bdata-field\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(html)) !== null) {
    const key = match[2].trim();
    if (key && !(key in fields)) {
      fields[key] = stripTags(match[3]);
    }
  }

  return fields;
}

export function applyDataFieldsToHtml(
  html: string,
  fields: Record<string, string>,
): string {
  if (!html) return "";
  let result = html;

  // Замена src у <img> с data-field
  result = result.replace(
    /<img\b([^>]*?)\bdata-field\s*=\s*["']([^"']+)["']([^>]*)>/gi,
    (full, before: string, rawKey: string, after: string) => {
      const key = rawKey.trim();
      const value = fields[key];
      if (!value) return full;
      const safe = escapeHtml(value);
      const attrs = `${before} data-field="${escapeHtml(key)}" ${after}`;
      if (/\bsrc\s*=/i.test(attrs)) {
        return `<img${attrs.replace(/\bsrc\s*=\s*["'][^"']*["']/i, `src="${safe}"`)}>`;
      }
      return `<img src="${safe}"${attrs}>`;
    },
  );

  // Замена текстового содержимого у парных тегов с data-field
  result = result.replace(
    /<([a-z0-9]+)\b([^>]*\bdata-field\s*=\s*["']([^"']+)["'][^>]*)>([\s\S]*?)<\/\1>/gi,
    (full, tag: string, attrs: string, rawKey: string, inner: string) => {
      const key = rawKey.trim();
      const value = fields[key];
      if (value === undefined || value === "") return full;
      // Если внутри есть только текст (или пусто), заменяем целиком
      const safe = escapeHtml(value);
      if (!inner.includes("data-field=")) {
        return `<${tag}${attrs}>${safe}</${tag}>`;
      }
      return full;
    },
  );

  return result;
}

export function extractDomain(sourceUrl: string): string {
  if (!sourceUrl?.trim()) return "custom";
  try {
    const parsed = new URL(
      sourceUrl.startsWith("http://") || sourceUrl.startsWith("https://")
        ? sourceUrl
        : `https://${sourceUrl}`,
    );
    return parsed.hostname.replace(/^www\./, "") || "custom";
  } catch {
    return "custom";
  }
}

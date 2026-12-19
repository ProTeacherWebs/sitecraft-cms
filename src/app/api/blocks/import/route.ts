import { z } from "zod";
import { insertCustomBlock } from "@/lib/db";
import { corsJson, corsOptions } from "@/lib/cors";
import {
  extractDataFields,
  extractDomain,
  sanitizeChromeHtml,
} from "@/lib/sanitize-html";
import { translateFieldsMap } from "@/lib/translator";
import { createUid } from "@/lib/templates";
import type { BlockCategory, CustomChromeBlock } from "@/types/sitecraft";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const importSchema = z.object({
  name: z.string().min(1).max(160),
  category: z
    .enum(["hero", "features", "pricing", "testimonials", "cta", "footer", "custom"])
    .default("custom"),
  sourceUrl: z.string().max(1000).default(""),
  previewImage: z.string().max(2000).optional(),
  html: z.string().min(1),
  designPrompt: z.string().max(20000).default(""),
  fields: z
    .object({
      ru: z.record(z.string(), z.string()).optional(),
      uz: z.record(z.string(), z.string()).optional(),
    })
    .optional(),
  autoTranslate: z.boolean().optional().default(false),
});

function isAuthorized(request: Request): boolean {
  const expected = process.env.CMS_IMPORT_TOKEN?.trim();
  if (!expected) return true;

  const xToken = request.headers.get("x-cms-token")?.trim();
  if (xToken && xToken === expected) return true;

  const authHeader = request.headers.get("authorization")?.trim();
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer === expected) return true;
  }

  return false;
}

export async function OPTIONS() {
  return corsOptions();
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return corsJson(
      { error: "Неверный или отсутствующий токен CMS_IMPORT_TOKEN." },
      { status: 401 },
    );
  }

  try {
    const raw = await request.json();
    const parsed = importSchema.safeParse(raw);
    if (!parsed.success) {
      return corsJson(
        {
          error: "Некорректный формат блока.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const sanitizedHtml = sanitizeChromeHtml(data.html);
    if (!sanitizedHtml) {
      return corsJson(
        { error: "HTML блока пуст после санитизации." },
        { status: 400 },
      );
    }

    const extracted = extractDataFields(sanitizedHtml);
    const ruFields: Record<string, string> = {
      ...extracted,
      ...(data.fields?.ru ?? {}),
    };
    const uzFields: Record<string, string> = { ...(data.fields?.uz ?? {}) };

    // Гарантируем совпадение набора ключей
    for (const key of Object.keys(ruFields)) {
      if (!(key in uzFields)) uzFields[key] = "";
    }

    let translationStatus: "skipped" | "translated" | "fallback-empty" = "skipped";
    let warning: string | undefined;

    if (data.autoTranslate && Object.keys(ruFields).length > 0) {
      const tr = await translateFieldsMap(ruFields, "ru", "uz");
      if (tr.translated) {
        for (const [k, v] of Object.entries(tr.fields)) {
          if (v?.trim()) uzFields[k] = v;
        }
        translationStatus = "translated";
      } else {
        translationStatus = "fallback-empty";
        warning = tr.warning;
      }
    }

    const block: CustomChromeBlock = {
      id: createUid("chrome"),
      name: data.name.trim(),
      category: data.category as BlockCategory,
      sourceUrl: data.sourceUrl.trim(),
      sourceDomain: extractDomain(data.sourceUrl),
      previewImage: data.previewImage?.trim() || undefined,
      html: sanitizedHtml,
      designPrompt: data.designPrompt,
      fields: {
        ru: ruFields,
        uz: uzFields,
      },
      createdAt: new Date().toISOString(),
    };

    const saved = insertCustomBlock(block);
    return corsJson(
      {
        block: saved,
        translationStatus,
        warning,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/blocks/import error:", err);
    return corsJson(
      { error: "Не удалось сохранить импортированный блок." },
      { status: 500 },
    );
  }
}

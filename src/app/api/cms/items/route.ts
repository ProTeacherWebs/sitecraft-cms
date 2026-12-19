import { NextResponse } from "next/server";
import { z } from "zod";
import { listItems, upsertItem } from "@/lib/db";
import { createUid } from "@/lib/templates";
import { slugify } from "@/lib/slugify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const itemSchema = z.object({
  id: z.string().min(1).optional(),
  slug: z.string().optional(),
  kind: z.enum(["article", "product"]),
  categoryId: z.string().default(""),
  title: z.object({
    ru: z.string().min(1),
    uz: z.string().default(""),
  }),
  excerpt: z
    .object({
      ru: z.string().default(""),
      uz: z.string().default(""),
    })
    .default({ ru: "", uz: "" }),
  body: z
    .object({
      ru: z.string().default(""),
      uz: z.string().default(""),
    })
    .default({ ru: "", uz: "" }),
  priceUzs: z.number().nonnegative().optional(),
  badge: z
    .object({
      ru: z.string().default(""),
      uz: z.string().default(""),
    })
    .optional(),
  image: z.string().optional(),
  publishedAt: z.string().optional(),
});

export async function GET() {
  try {
    return NextResponse.json({ items: listItems() });
  } catch (err) {
    console.error("GET /api/cms/items error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить записи." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = itemSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Проверьте обязательные поля записи." },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const item = upsertItem({
      id: d.id ?? createUid("item"),
      slug: d.slug?.trim() ? slugify(d.slug, "item") : slugify(d.title.ru, "item"),
      kind: d.kind,
      categoryId: d.categoryId,
      title: { ru: d.title.ru.trim(), uz: d.title.uz.trim() },
      excerpt: { ru: d.excerpt.ru.trim(), uz: d.excerpt.uz.trim() },
      body: { ru: d.body.ru.trim(), uz: d.body.uz.trim() },
      priceUzs: d.kind === "product" ? Math.round(d.priceUzs ?? 0) : undefined,
      badge:
        d.badge && (d.badge.ru.trim() || d.badge.uz.trim())
          ? { ru: d.badge.ru.trim(), uz: d.badge.uz.trim() }
          : undefined,
      image: d.image?.trim() || undefined,
      publishedAt: d.publishedAt?.trim() || new Date().toISOString().slice(0, 10),
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/cms/items error:", err);
    return NextResponse.json(
      { error: "Не удалось создать запись." },
      { status: 500 },
    );
  }
}

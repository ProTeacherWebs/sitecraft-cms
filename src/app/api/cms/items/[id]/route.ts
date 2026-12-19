import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteItem, upsertItem } from "@/lib/db";
import { slugify } from "@/lib/slugify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = z.object({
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

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const raw = await request.json();
    const parsed = updateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные для обновления записи." },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const item = upsertItem({
      id: decodeURIComponent(id),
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

    return NextResponse.json({ item });
  } catch (err) {
    console.error("PUT /api/cms/items/[id] error:", err);
    return NextResponse.json(
      { error: "Не удалось обновить запись." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const deleted = deleteItem(decodeURIComponent(id));
  if (!deleted) {
    return NextResponse.json({ error: "Запись не найдена." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, id });
}

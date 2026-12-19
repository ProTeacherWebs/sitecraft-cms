import { NextResponse } from "next/server";
import { z } from "zod";
import { listCategories, upsertCategory } from "@/lib/db";
import { createUid } from "@/lib/templates";
import { slugify } from "@/lib/slugify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const categorySchema = z.object({
  id: z.string().min(1).optional(),
  slug: z.string().optional(),
  name: z.object({
    ru: z.string().min(1),
    uz: z.string().optional().default(""),
  }),
});

export async function GET() {
  try {
    return NextResponse.json({ categories: listCategories() });
  } catch (err) {
    console.error("GET /api/cms/categories error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить категории." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = categorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Укажите название категории на русском языке." },
        { status: 400 },
      );
    }

    const ruName = parsed.data.name.ru.trim();
    const uzName = parsed.data.name.uz.trim() || ruName;
    const category = upsertCategory({
      id: parsed.data.id ?? createUid("cat"),
      slug: parsed.data.slug?.trim()
        ? slugify(parsed.data.slug, "cat")
        : slugify(ruName, "cat"),
      name: { ru: ruName, uz: uzName },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("POST /api/cms/categories error:", err);
    return NextResponse.json(
      { error: "Не удалось сохранить категорию." },
      { status: 500 },
    );
  }
}

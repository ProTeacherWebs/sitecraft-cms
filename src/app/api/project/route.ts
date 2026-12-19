import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudioState, saveProject, switchTemplate } from "@/lib/db";
import type { SiteProject, TemplateId } from "@/types/sitecraft";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const switchSchema = z.object({
  action: z.literal("switch-template"),
  templateId: z.enum(["news", "shop", "business", "corporate"]),
});

const saveSchema = z.object({
  project: z.object({
    id: z.string().min(1),
    templateId: z.enum(["news", "shop", "business", "corporate"]),
    name: z.object({ ru: z.string(), uz: z.string() }),
    siteKind: z.enum(["articles", "products"]),
    brand: z.object({
      primary: z.string(),
      accent: z.string(),
      surface: z.string(),
      ink: z.string(),
      headingFont: z.string(),
      bodyFont: z.string(),
    }),
    pages: z.array(z.unknown()),
    updatedAt: z.string(),
  }),
});

export async function GET() {
  try {
    const state = getStudioState();
    return NextResponse.json(state);
  } catch (err) {
    console.error("GET /api/project error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить проект из локальной БД." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const raw = await request.json();
    const switchParsed = switchSchema.safeParse(raw);
    if (switchParsed.success) {
      const bundle = switchTemplate(switchParsed.data.templateId as TemplateId);
      return NextResponse.json(bundle);
    }

    const saveParsed = saveSchema.safeParse(raw);
    if (saveParsed.success) {
      const saved = saveProject(saveParsed.data.project as SiteProject);
      return NextResponse.json({ ok: true, updatedAt: saved.updatedAt });
    }

    return NextResponse.json(
      { error: "Некорректное тело запроса PUT /api/project." },
      { status: 400 },
    );
  } catch (err) {
    console.error("PUT /api/project error:", err);
    return NextResponse.json(
      { error: "Не удалось сохранить проект в локальной БД." },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { translateFieldsMap } from "@/lib/translator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const translateSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("fields"),
    from: z.enum(["ru", "uz"]),
    to: z.enum(["ru", "uz"]),
    fields: z.record(z.string(), z.string()),
  }),
  z.object({
    mode: z.literal("page"),
    from: z.enum(["ru", "uz"]),
    to: z.enum(["ru", "uz"]),
    blocks: z.array(
      z.object({
        id: z.string().min(1),
        fields: z.record(z.string(), z.string()),
      }),
    ),
  }),
]);

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = translateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректный запрос для ИИ-перевода." },
        { status: 400 },
      );
    }

    const req = parsed.data;
    if (req.from === req.to) {
      return NextResponse.json(
        { error: "Исходный и целевой языки должны отличаться." },
        { status: 400 },
      );
    }

    if (req.mode === "fields") {
      const result = await translateFieldsMap(req.fields, req.from, req.to);
      if (!result.translated) {
        return NextResponse.json(
          { error: result.warning ?? "ИИ-перевод временно недоступен.", provider: "none" },
          { status: 503 },
        );
      }
      return NextResponse.json({ fields: result.fields, provider: result.provider });
    }

    // Режим page: объединяем все поля в один словарь для единого запроса
    const flat: Record<string, string> = {};
    const keysMeta: Array<{ flatKey: string; blockIndex: number; fieldKey: string }> = [];
    req.blocks.forEach((block, blockIndex) => {
      for (const [fieldKey, value] of Object.entries(block.fields)) {
        if (value?.trim()) {
          const flatKey = `b${blockIndex}__${fieldKey}`;
          flat[flatKey] = value;
          keysMeta.push({ flatKey, blockIndex, fieldKey });
        }
      }
    });

    const result = await translateFieldsMap(flat, req.from, req.to);
    if (!result.translated) {
      return NextResponse.json(
        { error: result.warning ?? "ИИ-перевод временно недоступен.", provider: "none" },
        { status: 503 },
      );
    }

    const outBlocks = req.blocks.map((b) => ({
      id: b.id,
      fields: {} as Record<string, string>,
    }));
    for (const meta of keysMeta) {
      const translatedVal = result.fields[meta.flatKey];
      if (translatedVal !== undefined) {
        outBlocks[meta.blockIndex].fields[meta.fieldKey] = translatedVal;
      }
    }

    return NextResponse.json({ blocks: outBlocks, provider: result.provider });
  } catch (err) {
    console.error("POST /api/ai/translate error:", err);
    return NextResponse.json(
      { error: "Внутренняя ошибка при ИИ-переводе." },
      { status: 500 },
    );
  }
}

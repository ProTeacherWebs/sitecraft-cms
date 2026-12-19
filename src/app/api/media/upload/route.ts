import { NextResponse } from "next/server";
import { saveUploadedImage } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const raw = formData.get("file");
    if (!raw || !(raw instanceof File)) {
      return NextResponse.json(
        { error: "Файл не найден в поле file." },
        { status: 400 },
      );
    }

    const arrayBuffer = await raw.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const asset = await saveUploadedImage(buffer, raw.name, raw.type);

    return NextResponse.json({ file: asset }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message === "UNSUPPORTED_TYPE") {
      return NextResponse.json(
        { error: "Поддерживаются только PNG, JPG, WebP, GIF и AVIF." },
        { status: 400 },
      );
    }
    if (message === "FILE_TOO_LARGE") {
      return NextResponse.json(
        { error: "Максимальный размер файла 10 МБ." },
        { status: 413 },
      );
    }
    if (message === "EMPTY_FILE") {
      return NextResponse.json({ error: "Загружен пустой файл." }, { status: 400 });
    }
    console.error("POST /api/media/upload error:", err);
    return NextResponse.json(
      { error: "Не удалось обработать и сохранить изображение." },
      { status: 500 },
    );
  }
}

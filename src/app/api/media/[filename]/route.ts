import { NextResponse } from "next/server";
import { deleteUploadedMedia, isSafeFilename } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  const decoded = decodeURIComponent(filename);

  if (!isSafeFilename(decoded)) {
    return NextResponse.json({ error: "Недопустимое имя файла." }, { status: 400 });
  }

  const deleted = deleteUploadedMedia(decoded);
  if (!deleted) {
    return NextResponse.json({ error: "Файл не найден." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, filename: decoded });
}

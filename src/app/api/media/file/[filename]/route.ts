import { NextResponse } from "next/server";
import { isSafeFilename, readUploadedMedia } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  const decoded = decodeURIComponent(filename);

  if (!isSafeFilename(decoded)) {
    return NextResponse.json({ error: "Недопустимое имя файла." }, { status: 400 });
  }

  const result = readUploadedMedia(decoded);
  if (!result) {
    return NextResponse.json({ error: "Файл не найден." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

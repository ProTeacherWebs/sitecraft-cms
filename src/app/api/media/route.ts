import { NextResponse } from "next/server";
import { listUploadedMedia } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const files = await listUploadedMedia();
    return NextResponse.json({ files });
  } catch (err) {
    console.error("GET /api/media error:", err);
    return NextResponse.json(
      { error: "Не удалось прочитать список файлов медиабиблиотеки." },
      { status: 500 },
    );
  }
}

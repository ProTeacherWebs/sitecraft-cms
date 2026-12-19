import { listCustomBlocks } from "@/lib/db";
import { corsJson, corsOptions } from "@/lib/cors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return corsOptions();
}

export async function GET() {
  try {
    const blocks = listCustomBlocks();
    return corsJson({ blocks });
  } catch (err) {
    console.error("GET /api/blocks/custom error:", err);
    return corsJson(
      { error: "Не удалось получить список Chrome-блоков." },
      { status: 500 },
    );
  }
}

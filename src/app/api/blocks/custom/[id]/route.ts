import { deleteCustomBlock } from "@/lib/db";
import { corsJson, corsOptions } from "@/lib/cors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return corsOptions();
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const deleted = deleteCustomBlock(decodeURIComponent(id));
  if (!deleted) {
    return corsJson({ error: "Блок не найден." }, { status: 404 });
  }
  return corsJson({ ok: true, id });
}

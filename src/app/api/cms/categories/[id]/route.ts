import { NextResponse } from "next/server";
import { deleteCategory } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const deleted = deleteCategory(decodeURIComponent(id));
  if (!deleted) {
    return NextResponse.json({ error: "Категория не найдена." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, id });
}

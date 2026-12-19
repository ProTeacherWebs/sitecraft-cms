import { NextResponse } from "next/server";
import { getStudioState } from "@/lib/db";
import { buildSiteZipBundle } from "@/lib/zip-exporter";
import type { TemplateBundle } from "@/types/sitecraft";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let bundle: TemplateBundle;
    try {
      const body = (await request.json()) as Partial<TemplateBundle>;
      if (body?.project?.pages && Array.isArray(body.items) && Array.isArray(body.categories)) {
        bundle = {
          project: body.project,
          categories: body.categories,
          items: body.items,
        };
      } else {
        bundle = getStudioState();
      }
    } catch {
      bundle = getStudioState();
    }

    const { buffer } = await buildSiteZipBundle(bundle);
    const filename = `sitecraft-${bundle.project.templateId || "site"}.zip`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("POST /api/export/zip error:", err);
    return NextResponse.json(
      { error: "Не удалось собрать ZIP-архив сайта." },
      { status: 500 },
    );
  }
}

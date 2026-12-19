import { NextResponse } from "next/server";

export const CHROME_CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-cms-token",
  "Access-Control-Max-Age": "86400",
};

export function corsJson(data: unknown, init?: { status?: number }): NextResponse {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: CHROME_CORS_HEADERS,
  });
}

export function corsOptions(): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: CHROME_CORS_HEADERS,
  });
}

import { NextRequest } from "next/server";
import { handlers } from "@/lib/auth";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

function normalizeAuthRequest(req: NextRequest): NextRequest {
  const url = new URL(req.url);
  if (!url.pathname.startsWith(`${basePath}/api/auth`)) {
    url.pathname = `${basePath}${url.pathname.startsWith("/") ? "" : "/"}${url.pathname}`;
  }
  return new NextRequest(url, req);
}

export async function GET(req: NextRequest) {
  return handlers.GET(normalizeAuthRequest(req));
}

export async function POST(req: NextRequest) {
  return handlers.POST(normalizeAuthRequest(req));
}

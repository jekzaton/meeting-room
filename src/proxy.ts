import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getBasePath, getPublicOrigin } from "@/lib/url";

const ADMIN_ONLY_PATHS = ["/admin/rooms", "/admin/users"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const origin = getPublicOrigin(request);
  const basePath = getBasePath();
  const session = await auth();

  // 1. ยังไม่ Login และพยายามเข้า /admin/*
  if (pathname.startsWith("/admin") && !session) {
    return NextResponse.redirect(new URL(`${basePath}/`, origin));
  }

  // 2. เส้นทางที่สงวนสิทธิ์เฉพาะ ADMIN เท่านั้น (/admin/rooms, /admin/users)
  if (ADMIN_ONLY_PATHS.some((p) => pathname.startsWith(p))) {
    const accountTable = (session?.user as { accountTable?: string })
      ?.accountTable;
    if (accountTable !== "ADMIN") {
      return NextResponse.redirect(new URL(`${basePath}/admin`, origin));
    }
  }

  // 3. Login แล้วแต่เข้ามาหน้า /login -> ส่งไปหน้า /admin
  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL(`${basePath}/admin`, origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};

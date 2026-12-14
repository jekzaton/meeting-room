import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const ADMIN_ONLY_PATHS = [
  "/admin/manageBooking",
  "/admin/rooms",
  "/admin/equipment",
  "/admin/users",
  "/admin/line",
];

function buildSafeRedirect(
  request: NextRequest,
  targetPathname: string,
  searchParams?: Record<string, string>,
): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = targetPathname;
  url.search = "";

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  if (forwardedHost && !forwardedHost.startsWith("0.0.0.0")) {
    url.host = forwardedHost;
  }
  if (forwardedProto) {
    url.protocol = `${forwardedProto.replace(":", "")}:`;
  }

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value) url.searchParams.set(key, value);
    }
  }

  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await auth();

  // 1. ยังไม่ Login และพยายามเข้า /admin/* -> ส่งไปหน้า /login พร้อมจำหน้าเดิม
  if (pathname.startsWith("/admin") && !session) {
    const callbackUrl = `${pathname}${search}`;
    return buildSafeRedirect(request, "/login", {
      callbackUrl: callbackUrl !== "/admin" ? callbackUrl : "",
    });
  }

  // 2. เส้นทางที่สงวนสิทธิ์เฉพาะ ADMIN เท่านั้น
  if (ADMIN_ONLY_PATHS.some((p) => pathname.startsWith(p))) {
    const accountTable = (
      session?.user as { accountTable?: string } | undefined
    )?.accountTable;
    if (accountTable !== "ADMIN") {
      return buildSafeRedirect(request, "/admin");
    }
  }

  // 3. Login แล้วแต่เข้ามาหน้า /login -> ส่งไปหน้า /admin
  if (pathname === "/login" && session) {
    return buildSafeRedirect(request, "/admin");
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};

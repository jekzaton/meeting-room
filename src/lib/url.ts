import type { NextRequest } from "next/server";

export function getBasePath(): string {
  const raw = (process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room").trim();
  if (!raw || raw === "/") return "";
  return raw.startsWith("/")
    ? raw.replace(/\/$/, "")
    : `/${raw.replace(/\/$/, "")}`;
}

function isInternalBindHost(host: string): boolean {
  const hostname = host.split(":")[0]?.toLowerCase() || "";
  return (
    !hostname ||
    hostname === "0.0.0.0" ||
    hostname === "::" ||
    hostname === "[::]"
  );
}

function getFallbackOrigin(): string {
  const configured = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.AUTH_URL ||
    process.env.NEXTAUTH_URL ||
    ""
  )
    .trim()
    .replace(/\/$/, "");

  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // ข้ามไปใช้ค่า localhost ด้านล่างหากรูปแบบ URL ไม่ถูกต้อง
    }
  }

  const port = process.env.PORT || "3000";
  return `http://localhost:${port}`;
}

/**
 * ตรวจจับ Origin จริงของเครื่องที่ผู้ใช้เปิดอยู่ (รองรับ localhost, LAN IP และ Reverse Proxy)
 */
export function getPublicOrigin(request: NextRequest): string {
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const host =
    forwardedHost || request.headers.get("host")?.split(",")[0]?.trim() || "";

  if (host && !isInternalBindHost(host)) {
    const isLocalHost =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]");

    const proto = forwardedProto
      ? forwardedProto.replace(":", "")
      : isLocalHost
        ? "http"
        : request.nextUrl.protocol.replace(":", "") || "http";

    return `${proto}://${host}`;
  }

  if (!isInternalBindHost(request.nextUrl.host)) {
    return request.nextUrl.origin;
  }

  return getFallbackOrigin();
}

/**
 * สร้าง Base URL ของแอปพลิเคชันอัตโนมัติ (รวม basePath เช่น /meeting-room)
 * - ถ้ารัน Local -> http://localhost:3000/meeting-room
<<<<<<< HEAD
 * - ถ้ารันผ่าน Nginx / Docker Production -> https://domain.go.th/meeting-room หรือ http://ip:3008/meeting-room
=======
 * - ถ้ารันผ่าน Nginx / Docker Production -> https://domain.go.th/meeting-room หรือ http://ip:3000/meeting-room
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
 */
export function getAppBaseUrl(req?: NextRequest): string {
  const basePath = getBasePath();

  if (req) {
    return `${getPublicOrigin(req)}${basePath}`;
  }

  const origin = getFallbackOrigin();
  return `${origin}${basePath}`;
}

/**
 * สร้าง Callback URL ของ Provider ID ตามเครื่องปัจจุบันอัตโนมัติ
 */
export function getProviderRedirectUri(request: NextRequest): string {
  const origin = getPublicOrigin(request);
  const basePath = getBasePath();
  return `${origin}${basePath}/api/auth/provider-id/callback`;
}

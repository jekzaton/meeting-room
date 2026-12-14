import { NextRequest } from "next/server";

export function getBasePath(): string {
  return process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
}

export function getPublicOrigin(req: NextRequest): string {
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim();
  const forwardedHost = req.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    .trim();
  const host = forwardedHost || req.headers.get("host");

  if (host) {
    const protocol =
      forwardedProto || req.nextUrl.protocol.replace(":", "") || "http";
    return `${protocol}://${host}`;
  }

  return req.nextUrl.origin;
}

/**
 * สร้าง Base URL ของแอปพลิเคชันอัตโนมัติ (รวม basePath เช่น /meeting-room)
 * - ถ้ารัน Local -> http://localhost:3000/meeting-room
 * - ถ้ารันผ่าน Nginx / Docker Production -> https://domain.go.th/meeting-room หรือ http://ip:3000/meeting-room
 */
export function getAppBaseUrl(req?: NextRequest): string {
  const basePath = getBasePath();

  if (req) {
    return `${getPublicOrigin(req)}${basePath}`;
  }

  const configuredOrigin = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    ""
  )
    .trim()
    .replace(/\/$/, "");

  if (configuredOrigin) {
    return configuredOrigin.endsWith(basePath)
      ? configuredOrigin
      : `${configuredOrigin}${basePath}`;
  }

  const port = process.env.PORT || "3000";
  return `http://localhost:${port}${basePath}`;
}

export function getProviderIdRedirectUri(req: NextRequest): string {
  if (process.env.PROVIDER_ID_REDIRECT_URI) {
    return process.env.PROVIDER_ID_REDIRECT_URI;
  }
  return `${getAppBaseUrl(req)}/api/auth/provider-id/callback`;
}

import { NextRequest, NextResponse } from "next/server";
<<<<<<< HEAD
import {
  getBasePath,
  getPublicOrigin,
  getProviderRedirectUri,
} from "@/lib/url";

export async function GET(request: NextRequest) {
  const origin = getPublicOrigin(request);
  const basePath = getBasePath();
  const healthIdBaseUrl =
    process.env.HEALTH_ID_BASE_URL || "https://moph.id.th";
  const clientId = (process.env.HEALTH_ID_CLIENT_ID || "").trim();

  if (!clientId) {
    return NextResponse.redirect(
      new URL(`${basePath}/login?error=provider_id_failed`, origin),
    );
  }

  const redirectUri = getProviderRedirectUri(request);

  const authUrl = new URL(`${healthIdBaseUrl}/oauth/redirect`);
=======
import { getProviderIdRedirectUri } from "@/lib/url";

export async function GET(req: NextRequest) {
  const healthBaseUrl = process.env.HEALTH_ID_BASE_URL || "https://moph.id.th";
  const clientId = process.env.HEALTH_ID_CLIENT_ID || "";
  const redirectUri = getProviderIdRedirectUri(req);

  const authUrl = new URL(`${healthBaseUrl}/oauth/redirect`);
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");

<<<<<<< HEAD
  const response = NextResponse.redirect(authUrl.toString());
  response.headers.set("Cache-Control", "no-store, max-age=0");

  // เก็บ redirect_uri ที่ใช้จริงไว้ใน Cookie ชั่วคราว เพื่อใช้ค่าเดียวกันตอนแลก Token ใน Callback
  response.cookies.set("provider_id_redirect_uri", redirectUri, {
    httpOnly: true,
    sameSite: "lax",
    secure: redirectUri.startsWith("https://"),
    path: "/",
    maxAge: 600, // 10 นาที
  });

  return response;
=======
  return NextResponse.redirect(authUrl.toString());
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
}

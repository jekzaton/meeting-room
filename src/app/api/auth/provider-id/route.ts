import { NextRequest, NextResponse } from "next/server";
import { getProviderIdRedirectUri } from "@/lib/url";

export async function GET(req: NextRequest) {
  const healthBaseUrl = process.env.HEALTH_ID_BASE_URL || "https://moph.id.th";
  const clientId = process.env.HEALTH_ID_CLIENT_ID || "";
  const redirectUri = getProviderIdRedirectUri(req);

  const authUrl = new URL(`${healthBaseUrl}/oauth/redirect`);
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");

  return NextResponse.redirect(authUrl.toString());
}

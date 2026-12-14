import { NextRequest, NextResponse } from "next/server";
<<<<<<< HEAD
import { cookies } from "next/headers";
=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
import { prisma } from "@/lib/prisma";
import { signIn } from "@/lib/auth";
import {
  getBasePath,
  getPublicOrigin,
<<<<<<< HEAD
  getProviderRedirectUri,
=======
  getProviderIdRedirectUri,
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
} from "@/lib/url";

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const basePath = getBasePath();
<<<<<<< HEAD
  const redirectUri =
    req.cookies.get("provider_id_redirect_uri")?.value ||
    getProviderRedirectUri(req);

  const redirectWithError = (errorCode: string) => {
    const res = NextResponse.redirect(
      new URL(`${basePath}/login?error=${errorCode}`, origin),
    );
    res.cookies.delete("provider_id_redirect_uri");
    return res;
  };

  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    return redirectWithError("missing_code");
=======
  const redirectUri = getProviderIdRedirectUri(req);

  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(
      new URL(`${basePath}/login?error=missing_code`, origin),
    );
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  }

  try {
    // ขั้นตอนที่ 1: นำ Authorization Code ไปแลก Health ID Token (moph.id.th)
    const healthTokenRes = await fetch(
      `${process.env.HEALTH_ID_BASE_URL || "https://moph.id.th"}/api/v1/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri,
          client_id: process.env.HEALTH_ID_CLIENT_ID,
          client_secret: process.env.HEALTH_ID_CLIENT_SECRET,
        }),
      },
    );
    const healthTokenData = await healthTokenRes.json();
    const healthAccessToken =
      healthTokenData?.data?.access_token || healthTokenData?.access_token;

    if (!healthAccessToken) {
      throw new Error("ไม่สามารถรับ Health ID Access Token ได้");
    }

    // ขั้นตอนที่ 2: นำ Health ID Token ไปแลก Provider ID Token (provider.id.th)
    const providerTokenRes = await fetch(
      `${process.env.PROVIDER_ID_BASE_URL || "https://provider.id.th"}/api/v1/services/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: process.env.PROVIDER_ID_CLIENT_ID,
          secret_key: process.env.PROVIDER_ID_SECRET_KEY,
          token_by: "Health ID",
          token: healthAccessToken,
        }),
      },
    );
    const providerTokenData = await providerTokenRes.json();
    const providerAccessToken = providerTokenData?.data?.access_token;

    if (!providerAccessToken) {
      throw new Error("บัญชีนี้ยังไม่ได้ลงทะเบียน Provider ID");
    }

    // ขั้นตอนที่ 3: ดึงข้อมูลบุคลากรจาก Provider ID Profile API
    const profileRes = await fetch(
      `${process.env.PROVIDER_ID_BASE_URL || "https://provider.id.th"}/api/v1/services/profile?position_type=1`,
      {
        headers: {
          Authorization: `Bearer ${providerAccessToken}`,
          "client-id": process.env.PROVIDER_ID_CLIENT_ID || "",
          "secret-key": process.env.PROVIDER_ID_SECRET_KEY || "",
        },
      },
    );
    const profileJson = await profileRes.json();
    const profile = profileJson?.data;

    if (!profile?.account_id) {
      throw new Error("ไม่พบข้อมูลโปรไฟล์จาก Provider ID");
    }

    const fullName =
      `${profile.title_th || ""}${profile.firstname_th || ""} ${profile.lastname_th || ""}`.trim();
    const primaryOrg = Array.isArray(profile.organization)
      ? profile.organization[0]
      : null;

    // ขั้นตอนที่ 4: บันทึกหรืออัปเดตข้อมูลผู้ใช้งานลงตาราง users ใน MySQL
    const dbUser = await prisma.user.upsert({
      where: { providerId: String(profile.account_id) },
      update: {
        fullName,
        email: profile.email || undefined,
        position: primaryOrg?.position || undefined,
        hcode: primaryOrg?.hcode || undefined,
        hnameTh: primaryOrg?.hname_th || undefined,
      },
      create: {
        providerId: String(profile.account_id),
        hashCid: profile.hash_cid || null,
        fullName,
        email: profile.email || null,
        position: primaryOrg?.position || null,
        hcode: primaryOrg?.hcode || null,
        hnameTh: primaryOrg?.hname_th || null,
        authType: "PROVIDER_ID",
        role: "USER",
        isActive: true,
      },
    });

    if (!dbUser.isActive) {
<<<<<<< HEAD
      return redirectWithError("account_disabled");
    }

    // ลบ Cookie ชั่วคราวก่อนสร้าง Session และ Redirect กลับหน้า /admin บน Origin ปัจจุบัน
    const cookieStore = await cookies();
    cookieStore.delete("provider_id_redirect_uri");

    await signIn("provider-id-token", {
      userId: dbUser.id,
      redirectTo: `${origin}${basePath}/admin`,
=======
      return NextResponse.redirect(
        new URL(`${basePath}/login?error=account_disabled`, origin),
      );
    }

    // สร้าง Session เข้าสู่ระบบหลังบ้าน
    await signIn("provider-id-token", {
      userId: dbUser.id,
      redirectTo: `${basePath}/admin`,
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
    });
  } catch (err) {
    // NextAuth signIn จะโยน NEXT_REDIRECT เมื่อสำเร็จ ให้ปล่อยผ่าน
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      String((err as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
    ) {
      throw err;
    }

    console.error("Provider ID OAuth Error:", err);
<<<<<<< HEAD
    return redirectWithError("provider_id_failed");
=======
    return NextResponse.redirect(
      new URL(`${basePath}/login?error=provider_id_failed`, origin),
    );
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  }
}

"use client";

import { signIn, signOut } from "next-auth/react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

export function buildLocalUrl(internalPath: string): string {
  const clean = internalPath.startsWith("/")
    ? internalPath
    : `/${internalPath}`;
  const withBase = clean.startsWith(BASE_PATH)
    ? clean
    : `${BASE_PATH}${clean === "/" ? "" : clean}`;

  if (typeof window === "undefined") return withBase;
  return `${window.location.origin}${withBase}`;
}

export async function loginWithCredentials(params: {
  username: string;
  password: string;
  callbackUrl?: string | null;
}) {
  const res = await signIn("credentials", {
    username: params.username.trim(),
    password: params.password,
    redirect: false,
  });

  if (!res || res.error) {
    return {
      ok: false as const,
      error: "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง",
    };
  }

  let nextPath = "/admin";
  if (params.callbackUrl) {
    try {
      const parsed = new URL(params.callbackUrl, window.location.origin);
      if (parsed.origin === window.location.origin) {
        nextPath = `${parsed.pathname}${parsed.search}`;
      }
    } catch {
      if (params.callbackUrl.startsWith("/")) {
        nextPath = params.callbackUrl;
      }
    }
  }

  window.location.assign(buildLocalUrl(nextPath));
  return { ok: true as const };
}

export async function logoutToLogin(redirectPath = "/login") {
  await signOut({ redirect: false });
  window.location.assign(buildLocalUrl(redirectPath));
}

"use client";

import { useState, useId } from "react";
import { useSearchParams } from "next/navigation";
<<<<<<< HEAD
import { signIn } from "next-auth/react";
=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  User,
  Lock,
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import CreditGuardBadge from "@/components/common/CreditGuardBadge";
import providerIdLogo from "../../../public/images/logo/provider-id.png";

const ERROR_MESSAGES: Record<string, string> = {
  provider_id_failed:
    "การยืนยันตัวตนผ่าน Provider ID ไม่สำเร็จ กรุณาตรวจสอบบัญชี Health ID / Provider ID",
  missing_code: "ไม่พบรหัสยืนยันตัวตน (Authorization Code) จากระบบ Health ID",
  account_disabled:
    "บัญชีผู้ใช้งานของคุณถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบโรงพยาบาลยางตลาด",
  CredentialsSignin:
    "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง หรือบัญชีถูกระงับการใช้งาน",
};

export default function LoginForm() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error") || "";
<<<<<<< HEAD
  const rawCallbackUrl = searchParams.get("callbackUrl") || "";
=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

  const usernameInputId = useId();
  const passwordInputId = useId();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>(
    () => ERROR_MESSAGES[urlError] || "",
  );
  const [loading, setLoading] = useState(false);

<<<<<<< HEAD
  const resolveRedirectTarget = (): string => {
    const defaultTarget = `${window.location.origin}${basePath}/admin`;
    if (!rawCallbackUrl) return defaultTarget;

    try {
      const parsed = new URL(rawCallbackUrl, window.location.origin);
      // อนุญาตเฉพาะการ Redirect ภายใน Origin ปัจจุบัน และป้องกันการวนกลับมาหน้า /login
      if (
        parsed.origin === window.location.origin &&
        !parsed.pathname.endsWith("/login")
      ) {
        const pathWithBase = parsed.pathname.startsWith(basePath)
          ? parsed.pathname
          : `${basePath}${parsed.pathname.startsWith("/") ? "" : "/"}${parsed.pathname}`;
        return `${window.location.origin}${pathWithBase}${parsed.search}`;
      }
    } catch {
      // ใช้ค่าเริ่มต้นหากรูปแบบ callbackUrl ไม่ถูกต้อง
    }

    return defaultTarget;
  };

=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  const handleLocalLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("กรุณากรอกชื่อผู้ใช้งานและรหัสผ่านให้ครบถ้วน");
      return;
    }

    setLoading(true);
    setError("");

    try {
<<<<<<< HEAD
      const res = await signIn("credentials", {
        username: trimmedUsername,
        password,
        redirect: false,
      });

      if (!res || res.error) {
=======
      // 1. ดึง CSRF Token จาก /meeting-room/api/auth/csrf
      const csrfRes = await fetch(`${basePath}/api/auth/csrf`, {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!csrfRes.ok) {
        throw new Error(
          "ไม่สามารถเชื่อมต่อระบบยืนยันตัวตนได้ กรุณาลองใหม่อีกครั้ง",
        );
      }

      const csrfData: { csrfToken?: string } = await csrfRes.json();
      if (!csrfData?.csrfToken) {
        throw new Error(
          "ไม่พบโทเค็นความปลอดภัย (CSRF Token) กรุณารีเฟรชหน้าเว็บ",
        );
      }

      // 2. ส่งข้อมูลเข้าสู่ระบบไปที่ /meeting-room/api/auth/callback/credentials
      const callbackUrl = `${window.location.origin}${basePath}/admin`;
      const body = new URLSearchParams({
        csrfToken: csrfData.csrfToken,
        username: trimmedUsername,
        password,
        callbackUrl,
        json: "true",
      });

      const loginRes = await fetch(
        `${basePath}/api/auth/callback/credentials`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
          credentials: "same-origin",
        },
      );

      const data = (await loginRes.json().catch(() => null)) as {
        url?: string;
      } | null;

      const resolvedUrl = data?.url || loginRes.url || "";
      const hasAuthError =
        !loginRes.ok ||
        resolvedUrl.includes("error=") ||
        resolvedUrl.endsWith("/login");

      if (hasAuthError) {
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
        setError(
          "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง หรือบัญชีถูกระงับการใช้งาน",
        );
        return;
      }

<<<<<<< HEAD
      // เข้าสู่ระบบสำเร็จ -> เปลี่ยนหน้าโดยยึด Origin ปัจจุบัน (localhost หรือ IP/Domain จริง)
      window.location.assign(resolveRedirectTarget());
=======
      // เข้าสู่ระบบสำเร็จ -> พาไปหน้าหลังบ้าน /meeting-room/admin
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`${basePath}/admin`);
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการเชื่อมต่อระบบ กรุณาลองใหม่อีกครั้ง",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between bg-white relative">
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 mb-7">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-500/20 mb-2">
              <KeyRound className="w-3 h-3 text-indigo-600" />
              <span>Authentication Portal</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              เข้าสู่ระบบหลังบ้าน
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              เลือกช่องทางการยืนยันตัวตนเพื่อเข้าใช้งานระบบจัดการห้องประชุม
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-indigo-700 bg-slate-100/90 hover:bg-indigo-50 ring-1 ring-slate-200/70 hover:ring-indigo-200 transition-all shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>หน้าปฏิทิน</span>
          </Link>
        </div>

        {/* ปุ่ม Provider ID ไล่เฉดสี ขาว -> มิ้นต์อ่อน -> เขียวมรกต ดีไซน์ Luxury */}
        <a
          href={`${basePath}/api/auth/provider-id`}
          className="group relative w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-white via-emerald-100/95 to-emerald-600 hover:via-emerald-200/95 hover:to-emerald-700 ring-1 ring-emerald-500/35 hover:ring-emerald-600/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_32px_-10px_rgba(16,185,129,0.38)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_20px_40px_-8px_rgba(5,150,105,0.48)] hover:-translate-y-0.5 flex items-center justify-between gap-3.5 transition-all duration-300 overflow-hidden"
        >
          {/* Top Specular Highlight */}
          <span className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-white via-white/95 to-emerald-200/60" />
          {/* Ambient Glow on Right */}
          <span className="pointer-events-none absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-emerald-300/25 blur-2xl group-hover:scale-125 transition-transform duration-500" />

          <div className="relative z-10 flex items-center gap-3.5 min-w-0">
            {/* โลโก้ Provider ID ลอยตัวคมชัด */}
            <div className="w-10 h-10 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
              <Image
                src={providerIdLogo}
                alt="Provider ID"
                width={40}
                height={40}
                priority
                className="w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(6,78,59,0.18)]"
              />
            </div>

            {/* เส้นแบ่งแนวตั้ง */}
            <div className="h-8 w-px bg-emerald-950/15 shrink-0" />

            <div className="text-left min-w-0">
              <div className="font-bold text-sm sm:text-[15px] tracking-wide text-emerald-950 truncate">
                เข้าสู่ระบบด้วย Provider ID
              </div>
              <div className="text-[11px] text-emerald-900/85 font-medium truncate">
                ยืนยันตัวตนบุคลากรสาธารณสุข (OAuth Health ID)
              </div>
            </div>
          </div>

          <span className="relative z-10 w-9 h-9 rounded-xl bg-white/95 group-hover:bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-900/10 flex items-center justify-center shrink-0 transition-all">
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </a>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200/90" />
          </div>
          <div className="relative flex justify-center text-[11px] font-medium">
            <span className="bg-white px-3.5 text-slate-400">
              หรือเข้าสู่ระบบด้วย Username / Password
            </span>
          </div>
        </div>

        {/* ฟอร์ม Username / Password */}
        <form onSubmit={handleLocalLogin} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 to-red-50/80 border border-rose-200/90 text-xs text-rose-700 font-medium flex items-start gap-2.5 shadow-2xs"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor={usernameInputId}
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              ชื่อผู้ใช้งาน (Username)
            </label>
            <div className="relative group">
              <User className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 absolute left-3.5 top-3.5 transition-colors" />
              <input
                id={usernameInputId}
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="กรอกชื่อผู้ใช้งาน"
                autoComplete="username"
                disabled={loading}
                aria-invalid={Boolean(error)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 bg-slate-50/70 focus:bg-white disabled:opacity-60 transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={passwordInputId}
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              รหัสผ่าน (Password)
            </label>
            <div className="relative group">
              <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 absolute left-3.5 top-3.5 transition-colors" />
              <input
                id={passwordInputId}
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                disabled={loading}
                aria-invalid={Boolean(error)}
                className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 bg-slate-50/70 focus:bg-white disabled:opacity-60 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={loading}
                className="absolute right-3 top-2.5 p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50/60 transition cursor-pointer"
                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 text-sm shadow-lg shadow-indigo-600/25 ring-1 ring-inset ring-white/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{loading ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบ"}</span>
          </button>
        </form>
      </div>

      {/* ป้ายเครดิตบรรทัดเดียว */}
      <div className="mt-7 pt-4 border-t border-slate-100 flex justify-center">
        <CreditGuardBadge variant="light" className="whitespace-nowrap" />
      </div>
    </div>
  );
}

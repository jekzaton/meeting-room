"use client";

<<<<<<< HEAD
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
=======
import Link from "next/link";
import Image from "next/image";
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
import {
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  CalendarDays,
  Building2,
<<<<<<< HEAD
  LogOut,
=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

import lghosLogo from "../../../public/images/logo/lghos.png";

interface PublicNavbarProps {
  isLoggedIn: boolean;
  todayThaiLabel: string;
}

export default function PublicNavbar({
  isLoggedIn,
  todayThaiLabel,
}: PublicNavbarProps) {
  const { theme, toggleTheme } = useTheme();
<<<<<<< HEAD
  const { status } = useSession();
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // ใช้ค่าจาก Server ระหว่างโหลด Session เพื่อป้องกันปุ่มกระพริบ และอัปเดตตามสถานะจริงทันที
  const authenticated =
    status === "loading" ? isLoggedIn : status === "authenticated";

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await signOut({ redirect: false });
    } finally {
      window.location.assign(`${window.location.origin}${basePath}/login`);
    }
  };
=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d

  return (
    <header className="sticky top-0 z-30 backdrop-blur-2xl bg-white/85 dark:bg-[#090D16]/85 border-b border-indigo-100/80 dark:border-white/10 shadow-[0_4px_30px_-12px_rgba(15,23,42,0.08)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-3">
        {/* Brand Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80 dark:ring-white/15 flex items-center justify-center">
            <Image
              src={lghosLogo}
              alt="โลโก้โรงพยาบาลยางตลาด"
              width={36}
              height={36}
              priority
              className="w-full h-full object-contain"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base sm:text-lg bg-gradient-to-r from-indigo-700 via-violet-700 to-cyan-600 dark:from-white dark:via-indigo-200 dark:to-cyan-300 bg-clip-text text-transparent truncate">
<<<<<<< HEAD
                YTH Meeting Room
=======
                Smart Meeting Room
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-cyan-300 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30">
                <Sparkles className="w-2.5 h-2.5" /> v1.0
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
              <span>ระบบปฏิทินและตารางการใช้ห้องประชุม</span>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-cyan-300">
                <Building2 className="w-3 h-3" />
                โรงพยาบาลยางตลาด
              </span>
            </div>
          </div>
        </div>

<<<<<<< HEAD
        {/* Right Controls: วันที่ปัจจุบัน + ปุ่มสลับ Dark Mode + ปุ่มเข้าสู่ระบบ/ออกจากระบบ */}
=======
        {/* Right Controls: วันที่ปัจจุบัน + ปุ่มสลับ Dark Mode + ปุ่มเข้าสู่ระบบ */}
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-100/90 dark:bg-slate-800/85 text-xs font-semibold text-slate-700 dark:text-slate-200 ring-1 ring-slate-200/80 dark:ring-white/10">
            <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
            <span>{todayThaiLabel}</span>
          </div>

          {/* ปุ่มสลับ Light / Dark Mode */}
          <button
            type="button"
            onClick={toggleTheme}
            title={
              theme === "dark"
                ? "เปลี่ยนเป็นโหมดสว่าง (Light Mode)"
                : "เปลี่ยนเป็นโหมดมืด (Dark Mode)"
            }
            aria-label="สลับโหมดแสงสว่าง"
            className="w-10 h-10 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 hover:bg-indigo-50 dark:hover:bg-slate-700 ring-1 ring-slate-200/80 dark:ring-white/10 flex items-center justify-center text-amber-500 dark:text-cyan-300 transition cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

<<<<<<< HEAD
          {authenticated ? (
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:brightness-110 shadow-md shadow-teal-600/20 ring-1 ring-white/20 transition"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>ระบบหลังบ้าน</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                title="ออกจากระบบ"
                aria-label="ออกจากระบบ"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-500/15 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 dark:hover:text-white ring-1 ring-rose-200/80 dark:ring-rose-500/30 transition cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">
                  {isLoggingOut ? "กำลังออก..." : "ออกจากระบบ"}
                </span>
              </button>
            </div>
=======
          {isLoggedIn ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:brightness-110 shadow-md shadow-teal-600/20 ring-1 ring-white/20 transition"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>เข้าสู่ระบบหลังบ้าน</span>
            </Link>
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-md shadow-indigo-600/25 ring-1 ring-white/20 transition"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>เข้าสู่ระบบ / จองห้อง</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

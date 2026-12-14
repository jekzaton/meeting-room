"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  ArrowUpRight,
  CalendarDays,
  Sparkles,
  Building2,
} from "lucide-react";

import providerIdLogo from "../../../public/images/logo/provider-id.png";

interface PublicHeaderProps {
  isLoggedIn: boolean;
}

const emptySubscribe = () => () => {};

function getFormattedThaiDate(): string {
  return new Date().toLocaleDateString("th-TH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function PublicHeader({ isLoggedIn }: PublicHeaderProps) {
  // ใช้ useSyncExternalStore ป้องกัน Hydration Mismatch และผ่านกฎ React 19 Lint 100%
  const todayLabel = useSyncExternalStore(
    emptySubscribe,
    getFormattedThaiDate,
    () => "",
  );

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-2xl border-b border-indigo-100/80 shadow-[0_10px_35px_-15px_rgba(30,27,75,0.1)]">
      {/* Top Luxury Gradient Accent Line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* ฝั่งซ้าย: Brand Identity (โลโก้โรงพยาบาลยางตลาด + ไอคอนระบบ + ชื่อระบบ) */}
        <Link
          href="/"
          className="group flex items-center gap-3.5 sm:gap-4 min-w-0"
        >
          {/* เส้นคั่นแนวตั้งไล่เฉด */}
          <div className="hidden sm:block h-9 w-px bg-gradient-to-b from-transparent via-indigo-200 to-transparent shrink-0" />

          {/* ชื่อระบบและสังกัดหน่วยงาน */}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base sm:text-xl tracking-tight bg-gradient-to-r from-slate-900 via-indigo-900 to-cyan-700 bg-clip-text text-transparent truncate">
<<<<<<< HEAD
                YTH Meeting Room
=======
                Smart Meeting Room
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-cyan-500/10 text-indigo-700 ring-1 ring-inset ring-indigo-500/25">
                <Sparkles className="w-2.5 h-2.5 text-indigo-600" /> v1.0
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate mt-0.5">
              <span className="truncate">
                ระบบปฏิทินและตารางการใช้ห้องประชุม
              </span>
              <span className="hidden sm:inline text-slate-300">•</span>
              <span className="hidden sm:inline-flex items-center gap-1 font-semibold text-indigo-900/80 shrink-0">
                <Building2 className="w-3 h-3 text-indigo-500" />
                โรงพยาบาลยางตลาด
              </span>
            </div>
          </div>
        </Link>

        {/* ฝั่งขวา: วันที่ปัจจุบัน + ปุ่มเข้าสู่ระบบ / จัดการหลังบ้าน */}
        <div className="flex items-center gap-3 shrink-0">
          {todayLabel && (
            <div className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-slate-50 to-indigo-50/60 text-slate-700 ring-1 ring-slate-200/80 text-xs font-medium shadow-2xs">
              <CalendarDays className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>{todayLabel}</span>
            </div>
          )}

          {isLoggedIn ? (
            <Link
              href="/admin"
              className="group inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:brightness-105 shadow-lg shadow-teal-600/25 ring-1 ring-white/25 transition-all duration-200"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>จัดการระบบหลังบ้าน</span>
              <ArrowUpRight className="w-4 h-4 opacity-85 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          ) : (
            <Link
              href="/login"
              className="group relative inline-flex items-center gap-2.5 pl-2.5 pr-4 sm:pl-3 sm:pr-5 py-2 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 hover:from-indigo-600 hover:via-violet-600 hover:to-cyan-600 shadow-lg shadow-indigo-950/20 ring-1 ring-white/15 transition-all duration-300"
            >
              <span className="w-8 h-8 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <Image
                  src={providerIdLogo}
                  alt="Provider ID"
                  width={22}
                  height={22}
                  priority
                  className="w-full h-full object-contain"
                />
              </span>
              <div className="flex flex-col text-left leading-tight">
                <span>เข้าสู่ระบบ</span>
                <span className="hidden sm:inline text-[10px] font-normal text-indigo-200 group-hover:text-white/95">
                  Provider ID / Admin
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-cyan-300 opacity-85 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform hidden sm:block" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

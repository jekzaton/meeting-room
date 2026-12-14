"use client";

import Link from "next/link";
import {
  CalendarCheck2,
  Users,
  Building2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface AdminWelcomeBannerProps {
  userName: string;
  isAdmin: boolean;
  todayBookings: number;
  totalUsers: number;
}

export default function AdminWelcomeBanner({
  userName,
  isAdmin,
  todayBookings,
  totalUsers,
}: AdminWelcomeBannerProps) {
  return (
    <section className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_24px_60px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      {/* Ambient Multi-Stop Gradient Orbs */}
      <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-gradient-to-br from-indigo-500/35 via-violet-500/20 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute left-1/3 -bottom-24 w-64 h-64 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />

      <div className="relative z-10 min-w-0">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold mb-3 ring-1 ring-white/15 backdrop-blur-md">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            {isAdmin ? "Administrator Workspace" : "Staff & Provider Workspace"}
          </span>
          <Sparkles className="w-3 h-3 text-cyan-300" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent truncate">
          สวัสดี, {userName}
        </h1>

        <p className="text-xs sm:text-sm text-indigo-200/90 mt-2 flex flex-wrap items-center gap-1.5">
          <Building2 className="w-4 h-4 text-cyan-300 shrink-0" />
          <span>ระบบบริหารจัดการห้องประชุมและอุปกรณ์ • โรงพยาบาลยางตลาด</span>
          <span className="hidden sm:inline text-indigo-400/60">•</span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-cyan-200 text-xs font-medium">
            วันนี้มีประชุม{" "}
            <strong className="text-white">{todayBookings}</strong> รายการ
          </span>
        </p>
      </div>

      {/* Quick Action Buttons */}
      <div className="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0">
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 hover:brightness-110 shadow-lg shadow-indigo-950/40 ring-1 ring-white/25 transition-all"
        >
          <CalendarCheck2 className="w-4 h-4" />
          <span>จัดการรายการจอง</span>
        </Link>

        {isAdmin && (
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-cyan-100 bg-white/10 hover:bg-white/18 ring-1 ring-white/20 backdrop-blur-md transition-all"
          >
            <Users className="w-4 h-4 text-cyan-300" />
            <span>ผู้ใช้งาน ({totalUsers})</span>
          </Link>
        )}
      </div>
    </section>
  );
}

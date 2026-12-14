"use client";

import {
  Users,
  UserPlus,
  DatabaseBackup,
  RefreshCw,
  ShieldCheck,
  KeyRound,
  Fingerprint,
} from "lucide-react";

interface UsersHeaderBarProps {
  stats: {
    totalAll: number;
    adminCount: number;
    localUserCount: number;
    providerUserCount: number;
  };
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenResync: () => void;
  onOpenCreate: () => void;
}

export default function UsersHeaderBar({
  stats,
  isRefreshing,
  onRefresh,
  onOpenResync,
  onOpenCreate,
}: UsersHeaderBarProps) {
  return (
    <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden">
      {/* Ambient Orbs */}
      <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/30 blur-3xl" />
      <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
            <Users className="w-3.5 h-3.5 text-cyan-300" />
            <span>Identity & Staff Directory • 172.16.101.34</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
            จัดการผู้ใช้งาน & บัญชี Admin
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200/85 mt-1">
            บริหารบัญชีบุคลากร (ใช้เลขบัตรประชาชน{" "}
            <code className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-200 font-mono text-xs">
              ac_cid
            </code>{" "}
            เป็น Username) พร้อมซิงค์ตรงจาก{" "}
            <code className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-200 font-mono text-xs">
              tbl_account
            </code>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white ring-1 ring-white/20 backdrop-blur-md transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-cyan-300 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>รีเฟรช</span>
          </button>

          <button
            type="button"
            onClick={onOpenResync}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-emerald-50 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-teal-950/40 ring-1 ring-white/25 transition cursor-pointer"
          >
            <DatabaseBackup className="w-4 h-4 text-emerald-200" />
            <span>Resync (tbl_account)</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-600 hover:brightness-110 shadow-lg shadow-indigo-950/40 ring-1 ring-white/25 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>เพิ่มผู้ใช้งานใหม่</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
        <div className="px-3.5 py-2.5 rounded-2xl bg-white/7 ring-1 ring-white/10 flex items-center justify-between">
          <span className="text-xs text-indigo-200">บัญชีทั้งหมด</span>
          <span className="text-base font-bold text-white tabular-nums">
            {stats.totalAll} บัญชี
          </span>
        </div>

        <div className="px-3.5 py-2.5 rounded-2xl bg-violet-500/18 ring-1 ring-violet-400/30 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-violet-200">
            <ShieldCheck className="w-3.5 h-3.5 text-violet-300" /> Admin
          </span>
          <span className="text-base font-bold text-violet-200 tabular-nums">
            {stats.adminCount} บัญชี
          </span>
        </div>

        <div className="px-3.5 py-2.5 rounded-2xl bg-sky-500/18 ring-1 ring-sky-400/30 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-sky-200">
            <KeyRound className="w-3.5 h-3.5 text-sky-300" /> บุคลากร (CID)
          </span>
          <span className="text-base font-bold text-sky-200 tabular-nums">
            {stats.localUserCount} บัญชี
          </span>
        </div>

        <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-500/18 ring-1 ring-emerald-400/30 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-200">
            <Fingerprint className="w-3.5 h-3.5 text-emerald-300" /> Provider ID
          </span>
          <span className="text-base font-bold text-emerald-200 tabular-nums">
            {stats.providerUserCount} บัญชี
          </span>
        </div>
      </div>
    </section>
  );
}

"use client";

import {
  CalendarCheck2,
  CalendarPlus,
  RefreshCw,
  CheckCircle2,
  Hourglass,
  XCircle,
} from "lucide-react";

interface BookingsHeaderBarProps {
  counts: {
    all: number;
    pending: number;
    approved: number;
    rejectedOrCancelled: number;
  };
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenCreate: () => void;
}

export default function BookingsHeaderBar({
  counts,
  isRefreshing,
  onRefresh,
  onOpenCreate,
}: BookingsHeaderBarProps) {
  return (
    <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden">
      {/* Ambient Orbs */}
      <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/30 blur-3xl" />
      <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
            <CalendarCheck2 className="w-3.5 h-3.5 text-cyan-300" />
            <span>Booking Management</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
            จัดการรายการจองห้องประชุม
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200/85 mt-1">
            ตรวจสอบคิวขอใช้ห้อง อนุมัติรายการ แก้ไขรายละเอียด
            หรือเพิ่มการจองใหม่
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white ring-1 ring-white/20 backdrop-blur-md transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-cyan-300 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>รีเฟรช</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 hover:brightness-110 shadow-lg shadow-indigo-950/40 ring-1 ring-white/25 transition cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>สร้างรายการจองใหม่</span>
          </button>
        </div>
      </div>

      {/* Mini Status Summary Pills */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
        <div className="px-3.5 py-2.5 rounded-2xl bg-white/7 ring-1 ring-white/10 flex items-center justify-between">
          <span className="text-xs text-indigo-200">ทั้งหมด</span>
          <span className="text-base font-bold text-white tabular-nums">
            {counts.all}
          </span>
        </div>
        <div className="px-3.5 py-2.5 rounded-2xl bg-amber-500/15 ring-1 ring-amber-400/25 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-200">
            <Hourglass className="w-3.5 h-3.5 text-amber-300" /> รออนุมัติ
          </span>
          <span className="text-base font-bold text-amber-200 tabular-nums">
            {counts.pending}
          </span>
        </div>
        <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-400/25 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />{" "}
            อนุมัติแล้ว
          </span>
          <span className="text-base font-bold text-emerald-200 tabular-nums">
            {counts.approved}
          </span>
        </div>
        <div className="px-3.5 py-2.5 rounded-2xl bg-rose-500/15 ring-1 ring-rose-400/25 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-300" /> ปฏิเสธ/ยกเลิก
          </span>
          <span className="text-base font-bold text-rose-200 tabular-nums">
            {counts.rejectedOrCancelled}
          </span>
        </div>
      </div>
    </section>
  );
}

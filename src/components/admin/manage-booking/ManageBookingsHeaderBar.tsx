"use client";

import Link from "next/link";
import {
  CalendarCheck2,
  RefreshCw,
  CalendarPlus,
  Clock,
  CheckCircle2,
  XCircle,
  Layers,
  Sparkles,
  CalendarRange,
  X,
} from "lucide-react";
import type { ManageStatusFilter } from "./types";

interface ManageBookingsHeaderBarProps {
  counts: {
    all: number;
    pending: number;
    approved: number;
    rejectedOrCancelled: number;
  };
  activeStatus: ManageStatusFilter;
  dateRangeLabel?: string | null;
  isFilteredByScope?: boolean;
  isRefreshing: boolean;
  onSelectStatus: (status: ManageStatusFilter) => void;
  onClearDateRange?: () => void;
  onRefresh: () => void;
}

export default function ManageBookingsHeaderBar({
  counts,
  activeStatus,
  dateRangeLabel,
  isFilteredByScope = false,
  isRefreshing,
  onSelectStatus,
  onClearDateRange,
  onRefresh,
}: ManageBookingsHeaderBarProps) {
  const kpiCards: {
    key: ManageStatusFilter;
    label: string;
    count: number;
    unit: string;
    icon: React.ComponentType<{ className?: string }>;
    gradient: string;
    activeRing: string;
    activeBg: string;
    numberColor: string;
  }[] = [
    {
      key: "ALL",
      label: "รายการจองทั้งหมด",
      count: counts.all,
      unit: "รายการ",
      icon: Layers,
      gradient: "from-indigo-600 to-violet-600",
      activeRing: "ring-2 ring-indigo-500 dark:ring-cyan-400",
      activeBg:
        "bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/50 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900",
      numberColor: "text-slate-900 dark:text-white",
    },
    {
      key: "PENDING",
      label: "รอพิจารณาอนุมัติ",
      count: counts.pending,
      unit: "รายการ",
      icon: Clock,
      gradient: "from-amber-500 to-orange-600",
      activeRing: "ring-2 ring-amber-500",
      activeBg:
        "bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900",
      numberColor: "text-amber-600 dark:text-amber-400",
    },
    {
      key: "APPROVED",
      label: "อนุมัติใช้งานแล้ว",
      count: counts.approved,
      unit: "รายการ",
      icon: CheckCircle2,
      gradient: "from-emerald-500 to-teal-600",
      activeRing: "ring-2 ring-emerald-500",
      activeBg:
        "bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/40 dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900",
      numberColor: "text-emerald-600 dark:text-emerald-400",
    },
    {
      key: "REJECTED_CANCELLED",
      label: "ไม่อนุมัติ / ยกเลิก",
      count: counts.rejectedOrCancelled,
      unit: "รายการ",
      icon: XCircle,
      gradient: "from-rose-500 to-red-600",
      activeRing: "ring-2 ring-rose-500",
      activeBg:
        "bg-gradient-to-br from-rose-50/70 via-white to-red-50/40 dark:from-rose-950/40 dark:via-slate-900 dark:to-slate-900",
      numberColor: "text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Hero Banner */}
      <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>Admin Booking Control Center</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent flex items-center gap-2.5">
              <CalendarCheck2 className="w-6 h-6 text-cyan-300 shrink-0" />
              <span>จัดการรายการจองห้องประชุม</span>
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200/85 mt-1">
              พิจารณาอนุมัติ ไม่อนุมัติ ยกเลิก
              หรือแก้ไขเลื่อนวัน-เวลาและเปลี่ยนห้องประชุมได้ทันทีจากตารางด้านล่าง
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/20 text-white ring-1 ring-white/20 backdrop-blur-md transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 text-cyan-300 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>รีเฟรชข้อมูล</span>
            </button>

            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 hover:brightness-110 shadow-lg shadow-indigo-950/40 ring-1 ring-white/25 transition"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>สร้างรายการจองใหม่</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Active Date Range / Scope Indicator Bar (แสดงเมื่อมีการเลือกช่วงวันที่หรือกรองข้อมูล) */}
      {(dateRangeLabel || isFilteredByScope) && (
        <div className="px-4 py-2.5 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/45 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-indigo-900 dark:text-cyan-200">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <CalendarRange className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
              <span>สรุปยอดตามตัวกรองที่เลือก:</span>
            </span>
            {dateRangeLabel && (
              <span className="px-2.5 py-0.5 rounded-xl bg-white dark:bg-slate-900 font-bold text-indigo-700 dark:text-cyan-300 ring-1 ring-indigo-500/20 shadow-2xs">
                {dateRangeLabel}
              </span>
            )}
            {!dateRangeLabel && isFilteredByScope && (
              <span className="px-2.5 py-0.5 rounded-xl bg-white dark:bg-slate-900 font-semibold text-indigo-700 dark:text-cyan-300 ring-1 ring-indigo-500/20">
                ตามห้องประชุม / คำค้นหาที่ระบุ
              </span>
            )}
          </div>

          {dateRangeLabel && onClearDateRange && (
            <button
              type="button"
              onClick={onClearDateRange}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold text-indigo-700 dark:text-cyan-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>แสดงทุกช่วงเวลา</span>
            </button>
          )}
        </div>
      )}

      {/* 4 Interactive Status KPI Cards (คำนวณยอดตามช่วงวันที่ที่เลือกแบบเรียลไทม์) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const isSelected = activeStatus === card.key;
          return (
            <button
              type="button"
              key={card.key}
              onClick={() => onSelectStatus(card.key)}
              className={`group p-5 rounded-3xl text-left backdrop-blur-xl transition-all duration-200 cursor-pointer flex items-center justify-between shadow-sm hover:shadow-md hover:-translate-y-0.5 ${
                isSelected
                  ? `${card.activeBg} ${card.activeRing} shadow-md`
                  : "bg-white/95 dark:bg-slate-900/90 ring-1 ring-slate-900/5 dark:ring-white/10"
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                  {card.label}
                </p>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span
                    className={`text-2xl sm:text-3xl font-bold tabular-nums transition-colors ${
                      isSelected
                        ? card.numberColor
                        : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {card.count.toLocaleString("th-TH")}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {card.unit}
                  </span>
                </div>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-md flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}

"use client";

import {
  MonitorSpeaker,
  Plus,
  RefreshCw,
  CheckCircle2,
  Wrench,
  Layers,
} from "lucide-react";

interface EquipmentHeaderBarProps {
  stats: {
    totalItems: number;
    activeItems: number;
    maintenanceItems: number;
    totalUnits: number;
  };
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenCreate: () => void;
}

export default function EquipmentHeaderBar({
  stats,
  isRefreshing,
  onRefresh,
  onOpenCreate,
}: EquipmentHeaderBarProps) {
  return (
    <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden">
      {/* Ambient Orbs */}
      <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/30 blur-3xl" />
      <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
            <MonitorSpeaker className="w-3.5 h-3.5 text-cyan-300" />
            <span>Audio-Visual & IT Equipment</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
            จัดการอุปกรณ์โสตทัศนูปกรณ์
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200/85 mt-1">
            บริหารคลังอุปกรณ์เสริมสำหรับห้องประชุม กำหนดจำนวนคงคลัง หมวดหมู่
            และสถานะความพร้อมใช้งาน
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
            <Plus className="w-4 h-4" />
            <span>เพิ่มอุปกรณ์ใหม่</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
        <div className="px-3.5 py-2.5 rounded-2xl bg-white/7 ring-1 ring-white/10 flex items-center justify-between">
          <span className="text-xs text-indigo-200">รายการทั้งหมด</span>
          <span className="text-base font-bold text-white tabular-nums">
            {stats.totalItems} รายการ
          </span>
        </div>
        <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-400/25 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />{" "}
            พร้อมใช้งาน
          </span>
          <span className="text-base font-bold text-emerald-200 tabular-nums">
            {stats.activeItems} รายการ
          </span>
        </div>
        <div className="px-3.5 py-2.5 rounded-2xl bg-amber-500/15 ring-1 ring-amber-400/25 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-200">
            <Wrench className="w-3.5 h-3.5 text-amber-300" /> ซ่อมบำรุง
          </span>
          <span className="text-base font-bold text-amber-200 tabular-nums">
            {stats.maintenanceItems} รายการ
          </span>
        </div>
        <div className="px-3.5 py-2.5 rounded-2xl bg-cyan-500/15 ring-1 ring-cyan-400/25 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-cyan-200">
            <Layers className="w-3.5 h-3.5 text-cyan-300" /> จำนวนชิ้นรวม
          </span>
          <span className="text-base font-bold text-cyan-200 tabular-nums">
            {stats.totalUnits} ชุด
          </span>
        </div>
      </div>
    </section>
  );
}

"use client";

import {
  Search,
  DoorOpen,
  CalendarDays,
  CalendarRange,
  RotateCcw,
  X,
  ChevronDown,
} from "lucide-react";
import type { ManageRoomOption, ManageStatusFilter } from "./types";

interface ManageBookingsFilterBarProps {
  rooms: ManageRoomOption[];
  searchQuery: string;
  selectedRoomId: string;
  startDate: string;
  endDate: string;
  statusFilter: ManageStatusFilter;
  hasActiveFilters: boolean;
  onSearchChange: (val: string) => void;
  onRoomChange: (val: string) => void;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
  onApplyDatePreset: (preset: "TODAY" | "NEXT_7_DAYS" | "THIS_MONTH") => void;
  onStatusChange: (val: ManageStatusFilter) => void;
  onResetFilters: () => void;
}

const STATUS_TABS: { key: ManageStatusFilter; label: string }[] = [
  { key: "ALL", label: "ทั้งหมด" },
  { key: "PENDING", label: "รออนุมัติ" },
  { key: "APPROVED", label: "อนุมัติแล้ว" },
  { key: "REJECTED_CANCELLED", label: "ไม่อนุมัติ / ยกเลิก" },
];

export default function ManageBookingsFilterBar({
  rooms,
  searchQuery,
  selectedRoomId,
  startDate,
  endDate,
  statusFilter,
  hasActiveFilters,
  onSearchChange,
  onRoomChange,
  onStartDateChange,
  onEndDateChange,
  onApplyDatePreset,
  onStatusChange,
  onResetFilters,
}: ManageBookingsFilterBarProps) {
  return (
    <section className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_12px_35px_-15px_rgba(15,23,42,0.07)] dark:shadow-[0_16px_40px_-15px_rgba(0,0,0,0.5)] space-y-4">
      {/* แถวที่ 1: ค้นหาข้อความ + กรองห้องประชุม + ช่วงวันที่ (เริ่มต้น - สิ้นสุด) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        {/* ช่องค้นหา */}
        <div className="md:col-span-4">
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            ค้นหารายการจอง
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-indigo-500 dark:text-cyan-400 absolute left-3.5 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="เรื่องประชุม, ชื่อผู้จอง, แผนก, เบอร์..."
              className="w-full pl-10 pr-8 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* กรองห้องประชุม */}
        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            ห้องประชุม
          </label>
          <div className="relative">
            <DoorOpen className="w-4 h-4 text-indigo-500 dark:text-cyan-400 absolute left-3.5 top-2.5 pointer-events-none" />
            <select
              aria-label="กรองตามห้องประชุม"
              value={selectedRoomId}
              onChange={(e) => onRoomChange(e.target.value)}
              className="appearance-none w-full pl-10 pr-8 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">ทุกห้องประชุม ({rooms.length} ห้อง)</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} • {r.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-3 top-2.5" />
          </div>
        </div>

        {/* ช่วงวันที่: ตั้งแต่วันที่ - ถึงวันที่ */}
        <div className="md:col-span-5 grid grid-cols-2 gap-2.5">
          <div>
            <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
              <span>ตั้งแต่วันที่</span>
            </label>
            <input
              type="date"
              aria-label="ตั้งแต่วันที่"
              value={startDate}
              onChange={(e) => {
                const nextStart = e.target.value;
                onStartDateChange(nextStart);
                if (endDate && nextStart && nextStart > endDate) {
                  onEndDateChange(nextStart);
                }
              }}
              className="w-full px-3 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              <CalendarRange className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
              <span>ถึงวันที่</span>
            </label>
            <input
              type="date"
              aria-label="ถึงวันที่"
              min={startDate || undefined}
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* แถวที่ 2: แท็บสถานะ + ปุ่มลัดเลือกช่วงวันที่ + ปุ่มล้างตัวกรอง */}
      <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Status Tabs */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 ring-1 ring-slate-200/70 dark:ring-white/10 self-start">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                type="button"
                key={tab.key}
                onClick={() => onStatusChange(tab.key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ปุ่มลัดช่วงวันที่ + ปุ่มล้างตัวกรอง */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400 mr-1">
            ช่วงเวลาด่วน:
          </span>

          <button
            type="button"
            onClick={() => onApplyDatePreset("TODAY")}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-indigo-50/80 dark:bg-indigo-500/15 text-indigo-700 dark:text-cyan-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/70 dark:ring-indigo-500/25 transition cursor-pointer"
          >
            วันนี้
          </button>

          <button
            type="button"
            onClick={() => onApplyDatePreset("NEXT_7_DAYS")}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-indigo-50/80 dark:bg-indigo-500/15 text-indigo-700 dark:text-cyan-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/70 dark:ring-indigo-500/25 transition cursor-pointer"
          >
            7 วันข้างหน้า
          </button>

          <button
            type="button"
            onClick={() => onApplyDatePreset("THIS_MONTH")}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-indigo-50/80 dark:bg-indigo-500/15 text-indigo-700 dark:text-cyan-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/70 dark:ring-indigo-500/25 transition cursor-pointer"
          >
            เดือนนี้
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 ring-1 ring-rose-200 dark:ring-rose-500/30 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>ล้างตัวกรอง</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

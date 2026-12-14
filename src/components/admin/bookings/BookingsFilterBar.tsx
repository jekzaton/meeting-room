"use client";

import { Search, DoorOpen, RotateCcw } from "lucide-react";
import type { RoomOption } from "./types";

export type FilterStatusTab =
  | "ALL"
  | "PENDING"
  | "APPROVED"
  | "REJECTED_CANCELLED";

interface BookingsFilterBarProps {
  rooms: RoomOption[];
  searchQuery: string;
  selectedRoom: string;
  statusTab: FilterStatusTab;
  hasActiveFilters: boolean;
  onSearchChange: (val: string) => void;
  onRoomChange: (roomId: string) => void;
  onStatusTabChange: (tab: FilterStatusTab) => void;
  onResetFilters: () => void;
}

export default function BookingsFilterBar({
  rooms,
  searchQuery,
  selectedRoom,
  statusTab,
  hasActiveFilters,
  onSearchChange,
  onRoomChange,
  onStatusTabChange,
  onResetFilters,
}: BookingsFilterBarProps) {
  const tabs: { key: FilterStatusTab; label: string }[] = [
    { key: "ALL", label: "ทั้งหมด" },
    { key: "PENDING", label: "รออนุมัติ" },
    { key: "APPROVED", label: "อนุมัติแล้ว" },
    { key: "REJECTED_CANCELLED", label: "ไม่อนุมัติ / ยกเลิก" },
  ];

  return (
    <section className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.06)] space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* ช่องค้นหา */}
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาหัวข้อประชุม, ชื่อผู้ขอใช้ห้อง, หน่วยงาน..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/80 ring-1 ring-slate-200/80 dark:ring-white/10 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          />
        </div>

        {/* ตัวเลือกกรองตามห้องประชุม */}
        <div className="md:col-span-4 relative">
          <DoorOpen className="w-4 h-4 text-indigo-500 dark:text-cyan-400 absolute left-3.5 top-3 pointer-events-none" />
          <select
            value={selectedRoom}
            onChange={(e) => onRoomChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/80 ring-1 ring-slate-200/80 dark:ring-white/10 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition cursor-pointer"
          >
            <option value="ALL">ห้องประชุมทั้งหมด ({rooms.length} ห้อง)</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.code} • {room.name}
              </option>
            ))}
          </select>
        </div>

        {/* ปุ่มล้างตัวกรอง */}
        <div className="md:col-span-2 flex items-center justify-end">
          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ล้างตัวกรอง</span>
          </button>
        </div>
      </div>

      {/* แท็บสถานะ */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 dark:bg-slate-800/80 p-1.5 rounded-2xl">
        {tabs.map((tab) => {
          const active = statusTab === tab.key;
          return (
            <button
              type="button"
              key={tab.key}
              onClick={() => onStatusTabChange(tab.key)}
              className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

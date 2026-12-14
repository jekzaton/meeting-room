"use client";

import { Search, Tag, RotateCcw } from "lucide-react";
import type { EquipmentStatusType } from "./types";

export type EquipmentFilterTab = "ALL" | EquipmentStatusType;

interface EquipmentFilterBarProps {
  categories: string[];
  searchQuery: string;
  selectedCategory: string;
  statusTab: EquipmentFilterTab;
  hasActiveFilters: boolean;
  onSearchChange: (val: string) => void;
  onCategoryChange: (cat: string) => void;
  onStatusTabChange: (tab: EquipmentFilterTab) => void;
  onResetFilters: () => void;
}

export default function EquipmentFilterBar({
  categories,
  searchQuery,
  selectedCategory,
  statusTab,
  hasActiveFilters,
  onSearchChange,
  onCategoryChange,
  onStatusTabChange,
  onResetFilters,
}: EquipmentFilterBarProps) {
  const tabs: { key: EquipmentFilterTab; label: string }[] = [
    { key: "ALL", label: "ทั้งหมด" },
    { key: "ACTIVE", label: "พร้อมใช้งาน" },
    { key: "MAINTENANCE", label: "ซ่อมบำรุง / งดใช้" },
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
            placeholder="ค้นหารหัสอุปกรณ์ (เช่น EQ-001), ชื่ออุปกรณ์..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/80 ring-1 ring-slate-200/80 dark:ring-white/10 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          />
        </div>

        {/* ตัวเลือกกรองหมวดหมู่ */}
        <div className="md:col-span-4 relative">
          <Tag className="w-4 h-4 text-indigo-500 dark:text-cyan-400 absolute left-3.5 top-3 pointer-events-none" />
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/80 ring-1 ring-slate-200/80 dark:ring-white/10 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition cursor-pointer"
          >
            <option value="ALL">ทุกหมวดหมู่ ({categories.length} หมวด)</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                หมวด: {cat}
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
              className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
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

"use client";

import { Search, RotateCcw } from "lucide-react";
import type { DepartmentStatusFilter } from "./types";

interface DepartmentsFilterBarProps {
  searchQuery: string;
  statusTab: DepartmentStatusFilter;
  hasActiveFilters: boolean;
  onSearchChange: (val: string) => void;
  onStatusTabChange: (tab: DepartmentStatusFilter) => void;
  onResetFilters: () => void;
}

export default function DepartmentsFilterBar({
  searchQuery,
  statusTab,
  hasActiveFilters,
  onSearchChange,
  onStatusTabChange,
  onResetFilters,
}: DepartmentsFilterBarProps) {
  const tabs: { key: DepartmentStatusFilter; label: string }[] = [
    { key: "ALL", label: "ทั้งหมด" },
    { key: "ACTIVE", label: "เปิดใช้งาน" },
    { key: "INACTIVE", label: "ปิดใช้งาน" },
  ];

  return (
    <section className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ค้นหารหัสแผนก (เช่น DEPT-001), ชื่อแผนก / กลุ่มงาน, เบอร์โทรภายใน..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/80 ring-1 ring-slate-200/80 dark:ring-white/10 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
        />
      </div>

      {/* Status Tabs & Clear Button */}
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <div className="flex items-center gap-1 bg-slate-100/85 dark:bg-slate-800/85 p-1 rounded-2xl">
          {tabs.map((tab) => {
            const active = statusTab === tab.key;
            return (
              <button
                type="button"
                key={tab.key}
                onClick={() => onStatusTabChange(tab.key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ล้าง</span>
          </button>
        )}
      </div>
    </section>
  );
}

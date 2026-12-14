"use client";

import { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  ListFilter,
} from "lucide-react";

export interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  className?: string;
}

/**
 * สร้างรายการเลขหน้าพร้อมจุดไข่ปลา เช่น [1, "...", 4, 5, 6, "...", 15]
 */
function buildPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | "ellipsis-left" | "ellipsis-right")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis-left" | "ellipsis-right")[] = [1];

  const leftSibling = Math.max(2, currentPage - 1);
  const rightSibling = Math.min(totalPages - 1, currentPage + 1);

  if (leftSibling > 2) {
    pages.push("ellipsis-left");
  }

  for (let p = leftSibling; p <= rightSibling; p++) {
    pages.push(p);
  }

  if (rightSibling < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
}

export default function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  pageSizeOptions = [10, 20, 50, 100],
  onPageChange,
  onPageSizeChange,
  className = "",
}: PaginationBarProps) {
  const [jumpInput, setJumpInput] = useState("");

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  const pageNumbers = useMemo(
    () => buildPageNumbers(safePage, totalPages),
    [safePage, totalPages],
  );

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(jumpInput);
    if (!Number.isNaN(target) && target >= 1 && target <= totalPages) {
      onPageChange(Math.floor(target));
      setJumpInput("");
    }
  };

  if (totalItems === 0) return null;

  return (
    <nav
      aria-label="การแบ่งหน้าตารางข้อมูล"
      className={`p-4 sm:px-5 sm:py-3.5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_12px_32px_-15px_rgba(15,23,42,0.08)] dark:shadow-[0_16px_38px_-15px_rgba(0,0,0,0.55)] flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 transition-colors ${className}`}
    >
      {/* ฝั่งซ้าย: สรุปช่วงรายการ + Select Dropdown เลือกจำนวนแถวต่อหน้า */}
      <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 text-xs">
        <p className="text-slate-500 dark:text-slate-400">
          แสดง{" "}
          <strong className="font-bold text-indigo-600 dark:text-cyan-300 tabular-nums">
            {startItem.toLocaleString("th-TH")}–
            {endItem.toLocaleString("th-TH")}
          </strong>{" "}
          จากทั้งหมด{" "}
          <strong className="font-bold text-slate-800 dark:text-white tabular-nums">
            {totalItems.toLocaleString("th-TH")}
          </strong>{" "}
          รายการ
        </p>

        <span className="hidden sm:inline text-slate-200 dark:text-slate-700">
          |
        </span>

        {/* Select Dropdown เลือกจำนวนรายการต่อหน้า (10, 20, 50, 100) */}
        <div className="inline-flex items-center gap-2">
          <label
            htmlFor="pagination-page-size"
            className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
          >
            <ListFilter className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
            <span>แสดง</span>
          </label>

          <div className="relative inline-flex items-center">
            <select
              id="pagination-page-size"
              aria-label="จำนวนรายการต่อหน้า"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="appearance-none pl-3.5 pr-8 py-1.5 rounded-xl border border-slate-200/90 dark:border-white/15 bg-slate-50/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 text-xs font-bold text-indigo-700 dark:text-cyan-300 tabular-nums shadow-2xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all cursor-pointer"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size} รายการ
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400 pointer-events-none absolute right-2.5" />
          </div>

          <span className="text-slate-500 dark:text-slate-400">ต่อหน้า</span>
        </div>
      </div>

      {/* ฝั่งขวา: ปุ่มเปลี่ยนหน้า (หน้าแรก / ก่อนหน้า / เลขหน้า / ถัดไป / หน้าสุดท้าย + ข้ามหน้า) */}
      <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2">
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 ring-1 ring-slate-200/75 dark:ring-white/10">
          {/* ปุ่มไปหน้าแรก */}
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(1)}
            title="หน้าแรก"
            aria-label="ไปหน้าแรก"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-cyan-300 disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          {/* ปุ่มก่อนหน้า */}
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            title="หน้าก่อนหน้า"
            aria-label="หน้าก่อนหน้า"
            className="h-8 px-2.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-cyan-300 disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ก่อนหน้า</span>
          </button>

          {/* รายการเลขหน้า */}
          <div className="inline-flex items-center gap-1 px-0.5">
            {pageNumbers.map((item) => {
              if (item === "ellipsis-left" || item === "ellipsis-right") {
                return (
                  <span
                    key={item}
                    className="w-7 h-8 flex items-center justify-center text-xs font-bold text-slate-400 select-none"
                  >
                    …
                  </span>
                );
              }

              const isCurrent = item === safePage;
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => onPageChange(item)}
                  aria-current={isCurrent ? "page" : undefined}
                  aria-label={`หน้าที่ ${item}`}
                  className={`min-w-[32px] h-8 px-2 rounded-xl text-xs font-bold tabular-nums transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-sm shadow-indigo-500/25 ring-1 ring-white/20"
                      : "text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {/* ปุ่มถัดไป */}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            title="หน้าถัดไป"
            aria-label="หน้าถัดไป"
            className="h-8 px-2.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-cyan-300 disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          >
            <span className="hidden sm:inline">ถัดไป</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {/* ปุ่มไปหน้าสุดท้าย */}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(totalPages)}
            title="หน้าสุดท้าย"
            aria-label="ไปหน้าสุดท้าย"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-cyan-300 disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>

        {/* ช่องพิมพ์ข้ามไปหน้าที่ต้องการ (แสดงเมื่อมีมากกว่า 5 หน้า) */}
        {totalPages > 5 && (
          <form
            onSubmit={handleJumpSubmit}
            className="inline-flex items-center gap-1.5 text-xs"
          >
            <span className="text-slate-500 dark:text-slate-400">ไปหน้า:</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={String(safePage)}
              aria-label="ระบุเลขหน้าที่ต้องการไป"
              className="w-14 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-slate-800/90 text-center text-xs font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </form>
        )}
      </div>
    </nav>
  );
}

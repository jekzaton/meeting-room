"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

export interface DataPaginationProps {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  pageSizeOptions?: number[];
  itemLabel?: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  className?: string;
}

export default function DataPagination({
  totalItems,
  currentPage,
  pageSize,
  pageSizeOptions = [10, 20, 50, 100],
  itemLabel = "รายการ",
  onPageChange,
  onPageSizeChange,
  className = "",
}: DataPaginationProps) {
  if (totalItems <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  // คำนวณปุ่มเลขหน้าสูงสุด 5 ปุ่มรอบหน้าปัจจุบัน
  const visiblePages = (() => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, safePage - Math.floor(maxButtons / 2));
    const end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }
    for (let p = start; p <= end; p++) {
      pages.push(p);
    }
    return pages;
  })();

  return (
    <div
      className={`px-5 py-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/75 dark:bg-slate-950/55 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
    >
      {/* ฝั่งซ้าย: เลือกจำนวนแถวต่อหน้า + สรุปช่วงข้อมูล */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span>แสดง</span>
          <select
            aria-label="จำนวนรายการต่อหน้า"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold ring-1 ring-slate-200 dark:ring-white/15 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition cursor-pointer"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <span>{itemLabel} / หน้า</span>
        </div>

        <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
          |
        </span>

        <span>
          กำลังแสดง{" "}
          <strong className="text-slate-900 dark:text-white tabular-nums">
            {startIndex + 1}–{endIndex}
          </strong>{" "}
          จากทั้งหมด{" "}
          <strong className="text-indigo-600 dark:text-cyan-300 tabular-nums">
            {totalItems.toLocaleString("th-TH")}
          </strong>{" "}
          {itemLabel}
        </span>
      </div>

      {/* ฝั่งขวา: ปุ่มควบคุมการเปลี่ยนหน้า */}
      <div className="flex items-center justify-end gap-1">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(1)}
          title="หน้าแรก"
          aria-label="หน้าแรก"
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          title="หน้าก่อนหน้า"
          aria-label="หน้าก่อนหน้า"
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {visiblePages.map((pageNum) => {
          const isCurrent = pageNum === safePage;
          return (
            <button
              type="button"
              key={pageNum}
              onClick={() => onPageChange(pageNum)}
              aria-current={isCurrent ? "page" : undefined}
              className={`min-w-[34px] h-[34px] px-2.5 rounded-xl text-xs font-bold transition cursor-pointer tabular-nums ${
                isCurrent
                  ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-sm shadow-indigo-500/25"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20"
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          title="หน้าถัดไป"
          aria-label="หน้าถัดไป"
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(totalPages)}
          title="หน้าสุดท้าย"
          aria-label="หน้าสุดท้าย"
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

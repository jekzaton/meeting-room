"use client";

import {
  MonitorSpeaker,
  CheckCircle2,
  Wrench,
  Pencil,
  Trash2,
  Power,
  Layers,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MonitorOff,
} from "lucide-react";
import {
  getCategoryStyle,
  type EquipmentRecord,
  type EquipmentStatusType,
} from "./types";

interface EquipmentTableProps {
  equipments: EquipmentRecord[];
  totalFilteredCount: number;
  currentPage: number;
  pageSize: number;
  pageSizeOptions?: number[];
  processingId: string | null;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onToggleStatus: (
    equipment: EquipmentRecord,
    nextStatus: EquipmentStatusType,
  ) => void;
  onEdit: (equipment: EquipmentRecord) => void;
  onDelete: (equipment: EquipmentRecord) => void;
}

export default function EquipmentTable({
  equipments,
  totalFilteredCount,
  currentPage,
  pageSize,
  pageSizeOptions = [10, 20, 50, 100],
  processingId,
  onPageChange,
  onPageSizeChange,
  onToggleStatus,
  onEdit,
  onDelete,
}: EquipmentTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + equipments.length, totalFilteredCount);

  // สร้างเลขหน้าสำหรับแสดงผล (สูงสุด 5 ปุ่มรอบหน้าปัจจุบัน)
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

  if (totalFilteredCount === 0) {
    return (
      <div className="text-center py-16 px-4 rounded-3xl bg-white/85 dark:bg-slate-900/75 border border-dashed border-slate-200 dark:border-white/15">
        <MonitorOff className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2.5" />
        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
          ไม่พบรายการอุปกรณ์ตามเงื่อนไขที่ค้นหา
        </p>
        <p className="text-xs text-slate-400 mt-1">
          ลองล้างตัวกรองหรือกดปุ่ม &ldquo;เพิ่มอุปกรณ์ใหม่&rdquo; ด้านบน
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.09)] dark:shadow-[0_18px_45px_-15px_rgba(0,0,0,0.55)] overflow-hidden">
      {/* Top Gradient Accent Line */}
      <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500" />

      {/* Responsive Table Wrapper */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-white/10 bg-gradient-to-r from-slate-50/95 via-indigo-50/40 to-cyan-50/30 dark:from-slate-950/70 dark:via-indigo-950/30 dark:to-slate-900/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3.5 pl-5 pr-3 w-14 text-center">#</th>
              <th className="py-3.5 px-3 w-28">รหัสอุปกรณ์</th>
              <th className="py-3.5 px-3">ชื่ออุปกรณ์โสตทัศนูปกรณ์</th>
              <th className="py-3.5 px-3 w-40">หมวดหมู่</th>
              <th className="py-3.5 px-3 w-28 text-center">จำนวนคงคลัง</th>
              <th className="py-3.5 px-3 w-32 text-center">สถิติการยืม</th>
              <th className="py-3.5 px-3 w-36 text-center">สถานะ</th>
              <th className="py-3.5 pl-3 pr-5 w-44 text-right">จัดการ</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-white/8 text-xs sm:text-sm">
            {equipments.map((eq, idx) => {
              const rowNumber = startIndex + idx + 1;
              const isActive = eq.status === "ACTIVE";
              const isProcessing = processingId === eq.id;
              const usageCount = eq._count?.bookings ?? 0;
              const catStyle = getCategoryStyle(eq.category);

              return (
                <tr
                  key={eq.id}
                  className="group hover:bg-gradient-to-r hover:from-indigo-50/50 hover:via-violet-50/25 hover:to-transparent dark:hover:from-indigo-950/30 dark:hover:via-slate-800/40 dark:hover:to-transparent transition-colors"
                >
                  {/* ลำดับ */}
                  <td className="py-3.5 pl-5 pr-3 text-center text-xs font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
                    {rowNumber}
                  </td>

                  {/* รหัสอุปกรณ์ */}
                  <td className="py-3.5 px-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 ring-1 ring-slate-200/80 dark:ring-white/10">
                      {eq.code}
                    </span>
                  </td>

                  {/* ชื่ออุปกรณ์ + ไอคอนหมวดหมู่ */}
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${catStyle.gradient} text-white shadow-xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                      >
                        <MonitorSpeaker className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-cyan-300 transition-colors line-clamp-1">
                        {eq.name}
                      </span>
                    </div>
                  </td>

                  {/* หมวดหมู่ */}
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-xl ring-1 ${catStyle.softBg} ${catStyle.textAccent}`}
                    >
                      {eq.category}
                    </span>
                  </td>

                  {/* จำนวนคงคลัง */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-100 bg-slate-100/90 dark:bg-slate-800 px-2.5 py-1 rounded-xl ring-1 ring-slate-200/70 dark:ring-white/10 tabular-nums">
                      <Layers className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                      <span>{eq.totalQty} ชุด</span>
                    </span>
                  </td>

                  {/* สถิติการยืม */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      <CalendarCheck2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                      <span>{usageCount} ครั้ง</span>
                    </span>
                  </td>

                  {/* สถานะ */}
                  <td className="py-3.5 px-3 text-center">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>พร้อมใช้งาน</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-200 dark:ring-amber-500/30">
                        <Wrench className="w-3.5 h-3.5" />
                        <span>ซ่อมบำรุง</span>
                      </span>
                    )}
                  </td>

                  {/* ปุ่มจัดการ */}
                  <td className="py-3.5 pl-3 pr-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() =>
                          onToggleStatus(
                            eq,
                            isActive ? "MAINTENANCE" : "ACTIVE",
                          )
                        }
                        title={
                          isActive
                            ? "เปลี่ยนสถานะเป็นซ่อมบำรุง/งดใช้"
                            : "เปิดใช้งานอุปกรณ์"
                        }
                        className={`p-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                          isActive
                            ? "text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25"
                            : "text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => onEdit(eq)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 transition cursor-pointer disabled:opacity-50"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>แก้ไข</span>
                      </button>

                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => onDelete(eq)}
                        title="ลบอุปกรณ์"
                        className="p-2 rounded-xl text-rose-600 dark:text-rose-300 bg-rose-50/80 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer Bar (เลือก 10, 20, 50, 100 แถว) */}
      <div className="px-5 py-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* ซ้าย: ตัวเลือกจำนวนแสดงต่อหน้า + ข้อความบอกช่วงรายการ */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>แสดง</span>
            <select
              aria-label="จำนวนรายการต่อหน้า"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold ring-1 ring-slate-200 dark:ring-white/15 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <span>รายการ / หน้า</span>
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
              {totalFilteredCount}
            </strong>{" "}
            รายการ
          </span>
        </div>

        {/* ขวา: ปุ่มเปลี่ยนหน้า */}
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(1)}
            title="หน้าแรก"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            title="หน้าก่อนหน้า"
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
                className={`min-w-[34px] h-[34px] px-2.5 rounded-xl text-xs font-bold transition cursor-pointer tabular-nums ${
                  isCurrent
                    ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-sm"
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
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(totalPages)}
            title="หน้าสุดท้าย"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

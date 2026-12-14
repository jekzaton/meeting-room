"use client";

import {
  ShieldCheck,
  CreditCard,
  Fingerprint,
  Phone,
  Mail,
  Building2,
  Briefcase,
  Pencil,
  Trash2,
  UserX,
  Loader2,
} from "lucide-react";
import DataPagination from "@/components/common/DataPagination";
import type { UnifiedAccountRow } from "./types";

interface UsersTableProps {
  rows: UnifiedAccountRow[];
  totalFilteredCount: number;
  currentPage: number;
  pageSize: number;
  currentAdminId: string;
  processingId: string | null;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onToggleStatus: (row: UnifiedAccountRow) => void;
  onEdit: (row: UnifiedAccountRow) => void;
  onDelete: (row: UnifiedAccountRow) => void;
}

export default function UsersTable({
  rows,
  totalFilteredCount,
  currentPage,
  pageSize,
  currentAdminId,
  processingId,
  onPageChange,
  onPageSizeChange,
  onToggleStatus,
  onEdit,
  onDelete,
}: UsersTableProps) {
  const startIndex = (Math.max(1, currentPage) - 1) * pageSize;

  if (totalFilteredCount === 0) {
    return (
      <div className="text-center py-16 px-4 rounded-3xl bg-white/85 dark:bg-slate-900/75 border border-dashed border-slate-200 dark:border-white/15">
        <UserX className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2.5" />
        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
          ไม่พบบัญชีผู้ใช้งานตามเงื่อนไขที่ค้นหา
        </p>
        <p className="text-xs text-slate-400 mt-1">
          ลองล้างตัวกรอง หรือกดปุ่ม{" "}
          <strong className="text-teal-600 dark:text-cyan-300">
            Resync (tbl_account)
          </strong>{" "}
          เพื่อดึงข้อมูลบุคลากรจาก 172.16.101.34
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.09)] dark:shadow-[0_18px_45px_-15px_rgba(0,0,0,0.55)] overflow-hidden">
      {/* Top Gradient Accent */}
      <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500" />

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-white/10 bg-gradient-to-r from-slate-50/95 via-indigo-50/40 to-cyan-50/30 dark:from-slate-950/70 dark:via-indigo-950/30 dark:to-slate-900/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3.5 pl-5 pr-2 w-12 text-center">#</th>
              <th className="py-3.5 px-3 text-center">ชื่อ-สกุล</th>
              <th className="py-3.5 px-3 w-64">ตำแหน่ง / แผนก </th>
              <th className="py-3.5 px-3 w-28 text-center">สิทธิ์</th>
              <th className="py-3.5 px-3 w-32 text-center">สถานะ</th>
              <th className="py-3.5 pl-3 pr-5 w-36 text-right">จัดการ</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-white/8 text-xs sm:text-sm">
            {rows.map((row, idx) => {
              const rowNumber = startIndex + idx + 1;
              const isAdminRow = row.accountTable === "ADMIN";
              const isSelf = isAdminRow && row.id === currentAdminId;
              const isProcessing =
                processingId === `${row.accountTable}-${row.id}`;
              const initial = (row.ac_fname || row.fullName)
                .trim()
                .charAt(0)
                .toUpperCase();
              const accountIdentifier = row.ac_cid || row.username || "-";

              return (
                <tr
                  key={`${row.accountTable}-${row.id}`}
                  className="group hover:bg-gradient-to-r hover:from-indigo-50/50 hover:via-violet-50/25 hover:to-transparent dark:hover:from-indigo-950/30 dark:hover:via-slate-800/40 dark:hover:to-transparent transition-colors"
                >
                  {/* 1. ลำดับ */}
                  <td className="py-3.5 pl-5 pr-2 text-center text-xs font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
                    {rowNumber}
                  </td>

                  {/* 2. ชื่อ-สกุล + Username (ac_cid) + เบอร์โทร / อีเมล */}
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Avatar */}
                      <div
                        className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${
                          isAdminRow
                            ? "from-indigo-600 via-violet-600 to-purple-600"
                            : row.authType === "PROVIDER_ID"
                              ? "from-emerald-500 via-teal-500 to-cyan-600"
                              : "from-sky-500 via-blue-600 to-indigo-600"
                        } text-white font-bold text-sm shadow-sm flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                      >
                        {initial}
                      </div>

                      {/* ข้อมูลชื่อ + Username + เบอร์โทร */}
                      <div className="min-w-0 flex-1 space-y-1">
                        {/* บรรทัดบน: ชื่อ-นามสกุล */}
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-cyan-300 transition-colors truncate">
                            {row.fullName}
                          </span>
                          {isSelf && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 shrink-0">
                              คุณ
                            </span>
                          )}
                        </div>

                        {/* บรรทัดล่าง: Username / ac_cid + Provider ID + เบอร์โทร/อีเมล */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="inline-flex items-center gap-1 font-bold font-mono px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 ring-1 ring-slate-200/80 dark:ring-white/10">
                            <CreditCard className="w-3 h-3 text-indigo-500 dark:text-cyan-400 shrink-0" />
                            <span>{accountIdentifier}</span>
                          </span>

                          {row.authType === "PROVIDER_ID" && (
                            <span className="inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200/80 dark:ring-emerald-500/25">
                              <Fingerprint className="w-3 h-3 shrink-0" />
                              <span>Provider ID</span>
                            </span>
                          )}

                          {/* {row.ac_phone_number ? (
                            <span className="inline-flex items-center gap-1 font-medium text-teal-700 dark:text-cyan-300 pl-1 tabular-nums">
                              <Phone className="w-3 h-3 shrink-0" />
                              <span>{row.ac_phone_number}</span>
                            </span>
                          ) : row.email ? (
                            <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-400 pl-1 truncate max-w-[180px]">
                              <Mail className="w-3 h-3 shrink-0" />
                              <span className="truncate">{row.email}</span>
                            </span>
                          ) : null} */}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* 3. ตำแหน่ง & แผนก (อยู่ช่องเดียวกัน) */}
                  <td className="py-3.5 px-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                        <Briefcase className="w-3.5 h-3.5 text-violet-500 dark:text-indigo-300 shrink-0" />
                        <span className="truncate">{row.ps_name || "-"}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <Building2 className="w-3.5 h-3.5 text-indigo-500/80 dark:text-cyan-400/80 shrink-0" />
                        <span className="truncate">{row.dep_name || "-"}</span>
                      </div>
                    </div>
                  </td>

                  {/* 4. ระดับสิทธิ์ */}
                  <td className="py-3.5 px-3 text-center">
                    {isAdminRow ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-violet-200 ring-1 ring-violet-300/80 dark:ring-violet-500/35 whitespace-nowrap">
                        <ShieldCheck className="w-3 h-3" />
                        <span>ADMIN</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-200 dark:ring-sky-500/30 whitespace-nowrap">
                        <span>USER</span>
                      </span>
                    )}
                  </td>

                  {/* 5. สถานะ (Interactive Toggle Switch) */}
                  <td className="py-3.5 px-3 text-center">
                    <div className="inline-flex flex-col items-center gap-1">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={row.isActive}
                        aria-label={
                          row.isActive
                            ? `ปิดใช้งานบัญชี ${row.fullName}`
                            : `เปิดใช้งานบัญชี ${row.fullName}`
                        }
                        disabled={isProcessing || isSelf}
                        onClick={() => onToggleStatus(row)}
                        title={
                          isSelf
                            ? "ไม่สามารถระงับสิทธิ์บัญชีตัวเองได้"
                            : row.isActive
                              ? "คลิกเพื่อระงับสิทธิ์การใช้งาน"
                              : "คลิกเพื่อเปิดใช้งานบัญชี"
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                          isSelf
                            ? "opacity-50 cursor-not-allowed"
                            : "cursor-pointer"
                        } ${
                          row.isActive
                            ? "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-sm shadow-emerald-500/30"
                            : "bg-slate-300 dark:bg-slate-700"
                        }`}
                      >
                        <span
                          className={`inline-flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
                            row.isActive ? "translate-x-5" : "translate-x-0"
                          }`}
                        >
                          {isProcessing && (
                            <Loader2 className="w-3 h-3 text-indigo-600 animate-spin" />
                          )}
                        </span>
                      </button>

                      <span
                        className={`text-[10px] font-semibold whitespace-nowrap ${
                          row.isActive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-500 dark:text-rose-400"
                        }`}
                      >
                        {row.isActive ? "เปิดใช้งาน" : "ระงับสิทธิ์"}
                      </span>
                    </div>
                  </td>

                  {/* 6. ปุ่มจัดการ (แก้ไข / ลบ) */}
                  <td className="py-3.5 pl-3 pr-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => onEdit(row)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>แก้ไข</span>
                      </button>

                      <button
                        type="button"
                        disabled={isProcessing || isSelf}
                        onClick={() => onDelete(row)}
                        title={
                          isSelf
                            ? "ไม่สามารถลบบัญชีตัวเองได้"
                            : "ลบบัญชีผู้ใช้งาน"
                        }
                        className="p-2 rounded-xl text-rose-600 dark:text-rose-300 bg-rose-50/80 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none shrink-0"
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

      {/* Reusable DataPagination Component */}
      <DataPagination
        totalItems={totalFilteredCount}
        currentPage={currentPage}
        pageSize={pageSize}
        itemLabel="บัญชี"
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}

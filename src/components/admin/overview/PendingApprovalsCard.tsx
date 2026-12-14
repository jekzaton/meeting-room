"use client";

import Link from "next/link";
import { Hourglass, Clock, ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { SerializedBooking } from "./types";

interface PendingApprovalsCardProps {
  totalPending: number;
  pendingList: SerializedBooking[];
}

export default function PendingApprovalsCard({
  totalPending,
  pendingList,
}: PendingApprovalsCardProps) {
  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Bangkok",
    });

  const formatThaiDate = (iso: string) =>
    new Date(iso).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Bangkok",
    });

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.08)] dark:shadow-[0_16px_40px_-15px_rgba(0,0,0,0.5)] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 dark:from-amber-500/20 dark:to-orange-500/20 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/25 flex items-center justify-center shrink-0">
            <Hourglass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
              รายการจองที่รอพิจารณาอนุมัติ
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              มีทั้งหมด{" "}
              <strong className="text-amber-600 dark:text-amber-400">
                {totalPending}
              </strong>{" "}
              รายการที่รอตรวจสอบ
            </p>
          </div>
        </div>

        <Link
          href="/admin/bookings"
          className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-white bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 px-3.5 py-1.5 rounded-full transition"
        >
          <span>จัดการทั้งหมด</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {pendingList.length === 0 ? (
        <div className="text-center py-10 px-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700/80">
          <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            ไม่มีรายการจองที่ค้างพิจารณาในขณะนี้
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingList.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-gradient-to-r from-amber-50/50 via-white to-white dark:from-amber-950/20 dark:via-slate-800/70 dark:to-slate-800/70 ring-1 ring-amber-200/80 dark:ring-amber-500/25 hover:ring-amber-400 dark:hover:ring-amber-400/50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-semibold text-white px-2.5 py-0.5 rounded-full bg-gradient-to-r ${
                      item.room.colorTheme || "from-indigo-600 to-violet-600"
                    }`}
                  >
                    {item.room.name}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-500/20 px-2.5 py-0.5 rounded-full">
                    รออนุมัติ
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1.5 truncate">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400 shrink-0" />
                    {formatThaiDate(item.startTime)}{" "}
                    {formatTime(item.startTime)} - {formatTime(item.endTime)} น.
                  </span>
                  <span className="truncate">
                    ผู้ขอใช้:{" "}
                    <strong className="text-slate-700 dark:text-slate-200">
                      {item.bookedBy}
                    </strong>
                  </span>
                </p>
              </div>

              <Link
                href="/admin/bookings"
                className="shrink-0 self-start sm:self-center inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:brightness-110 shadow-xs transition"
              >
                <span>ตรวจสอบ</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

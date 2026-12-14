"use client";

import { Sparkles, Calendar as CalendarIcon } from "lucide-react";
import type { SerializedBooking } from "./types";

interface RecentApprovedCardProps {
  upcomingList: SerializedBooking[];
}

export default function RecentApprovedCard({
  upcomingList,
}: RecentApprovedCardProps) {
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
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 dark:from-emerald-500/20 dark:to-teal-500/20 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/25 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            ตารางการประชุมที่อนุมัติล่าสุด
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            รายการใช้งานห้องประชุมที่ยืนยันเรียบร้อยแล้ว
          </p>
        </div>
      </div>

      {upcomingList.length === 0 ? (
        <div className="text-center py-10 px-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700/80 text-xs text-slate-500 dark:text-slate-400">
          <CalendarIcon className="w-6 h-6 mx-auto mb-1.5 text-slate-400" />
          ยังไม่มีรายการประชุมที่อนุมัติในระบบ
        </div>
      ) : (
        <div className="space-y-2.5">
          {upcomingList.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 ring-1 ring-slate-200/80 dark:ring-white/10 transition flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                  {item.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  <span className="font-medium text-indigo-700 dark:text-cyan-300">
                    {item.room.name}
                  </span>{" "}
                  • {formatThaiDate(item.startTime)} (
                  {formatTime(item.startTime)} - {formatTime(item.endTime)} น.)
                </p>
              </div>
              <span className="shrink-0 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 ring-1 ring-emerald-200 dark:ring-emerald-500/30 px-2.5 py-1 rounded-full">
                อนุมัติแล้ว
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

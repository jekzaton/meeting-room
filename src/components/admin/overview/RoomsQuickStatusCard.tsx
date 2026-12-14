"use client";

import Link from "next/link";
import { MapPin, BookOpenCheck, ArrowUpRight, Users } from "lucide-react";
import type { SerializedRoom } from "./types";

interface RoomsQuickStatusCardProps {
  rooms: SerializedRoom[];
}

export default function RoomsQuickStatusCard({
  rooms,
}: RoomsQuickStatusCardProps) {
  return (
    <div className="lg:col-span-5 space-y-6">
      {/* รายการห้องประชุมในระบบ */}
      <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.08)] dark:shadow-[0_16px_40px_-15px_rgba(0,0,0,0.5)] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            ห้องประชุมในระบบ ({rooms.length} ห้อง)
          </h2>
          <Link
            href="/admin/rooms"
            className="text-xs font-semibold text-indigo-600 dark:text-cyan-300 hover:underline shrink-0"
          >
            จัดการห้อง →
          </Link>
        </div>

        <div className="space-y-2.5">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="group p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 ring-1 ring-slate-200/80 dark:ring-white/10 hover:ring-indigo-300 dark:hover:ring-indigo-500/40 transition flex items-center justify-between gap-3 relative overflow-hidden"
            >
              {/* แถบสีประจำห้องด้านซ้าย */}
              <div
                className={`w-1 self-stretch rounded-full bg-gradient-to-b ${
                  room.colorTheme || "from-indigo-600 to-cyan-500"
                } shrink-0`}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 ring-1 ring-slate-200 dark:ring-white/10 shrink-0">
                    {room.code}
                  </span>
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {room.name}
                  </p>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 truncate">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{room.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-0.5 shrink-0 font-medium text-indigo-600 dark:text-indigo-300">
                    <Users className="w-3 h-3" />
                    {room.capacity}
                  </span>
                </div>
              </div>

              {room.status === "AVAILABLE" ? (
                <span className="shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-500/30">
                  พร้อมใช้งาน
                </span>
              ) : (
                <span className="shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-200 dark:ring-amber-500/30">
                  ปิดปรับปรุง
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* การ์ดทางลัดคู่มือ Provider ID */}
      <Link
        href="/admin/provider-guide"
        className="group block p-5 rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 dark:from-emerald-700 dark:via-teal-800 dark:to-cyan-900 text-white shadow-lg shadow-teal-600/20 hover:brightness-105 ring-1 ring-white/20 transition-all relative overflow-hidden"
      >
        <div className="pointer-events-none absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/15 blur-2xl group-hover:scale-125 transition-transform duration-500" />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <BookOpenCheck className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm truncate">
                คู่มือการใช้งานและเชื่อมต่อ Provider ID
              </h3>
              <p className="text-xs text-teal-100/95 mt-0.5 line-clamp-1">
                ดูขั้นตอนการยืนยันตัวตน Health ID OAuth 2.0 สำหรับบุคลากร
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-5 h-5 text-white shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </div>
      </Link>
    </div>
  );
}

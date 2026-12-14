"use client";

import Link from "next/link";
import {
  CheckCircle2,
  DoorOpen,
  CalendarClock,
  CalendarPlus,
  LayoutDashboard,
} from "lucide-react";
import type { ExistingBookingSlot } from "./types";

interface BookingSuccessModalProps {
  createdBookings: ExistingBookingSlot[];
  isAdmin: boolean;
  onBookAnother: () => void;
}

export default function BookingSuccessModal({
  createdBookings,
  isAdmin,
  onBookAnother,
}: BookingSuccessModalProps) {
  if (createdBookings.length === 0) return null;

  const first = createdBookings[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold">
            {isAdmin
              ? "จองห้องประชุมสำเร็จ (อนุมัติแล้ว)"
              : "ส่งคำขอจองห้องประชุมสำเร็จ"}
          </h3>
          <p className="text-xs text-emerald-100">
            {isAdmin
              ? "รายการจองแสดงบนปฏิทินการใช้ห้องประชุมเรียบร้อยแล้ว"
              : "คำขอจองของคุณถูกส่งไปยังผู้ดูแลระบบเพื่อพิจารณาอนุมัติแล้ว"}
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-2">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {first.title}
            </p>
            <p className="text-xs font-semibold text-indigo-700 dark:text-cyan-300 flex items-center gap-1.5">
              <DoorOpen className="w-3.5 h-3.5" />
              <span>
                {first.room.code} • {first.room.name}
              </span>
            </p>
            <div className="pt-2 border-t border-slate-200/60 dark:border-white/10 space-y-1">
              {createdBookings.map((b) => {
                const s = new Date(b.startTime);
                const e = new Date(b.endTime);
                return (
                  <div
                    key={b.id}
                    className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <CalendarClock className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
                    <span>
                      {s.toLocaleDateString("th-TH", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      เวลา{" "}
                      {s.toLocaleTimeString("th-TH", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      –{" "}
                      {e.toLocaleTimeString("th-TH", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      น.
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={onBookAnother}
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>จองรายการเพิ่ม</span>
            </button>

            <Link
              href={isAdmin ? "/admin" : "/"}
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-105 shadow-md transition"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>ไปหน้าปฏิทิน</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

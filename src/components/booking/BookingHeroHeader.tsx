"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarPlus,
  History,
  Sparkles,
  DoorOpen,
  CheckCircle2,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

interface BookingHeroHeaderProps {
  activeView: "FORM" | "HISTORY";
  myBookingsCount: number;
  availableCount: number;
  totalActiveRoomsCount: number;
  isAdmin: boolean;
  onViewChange: (view: "FORM" | "HISTORY") => void;
}

export default function BookingHeroHeader({
  activeView,
  myBookingsCount,
  availableCount,
  totalActiveRoomsCount,
  isAdmin,
  onViewChange,
}: BookingHeroHeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <section className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_22px_55px_-15px_rgba(30,27,75,0.5)] ring-1 ring-white/15 relative overflow-hidden">
      {/* Ambient Orbs */}
      <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-indigo-500/30 blur-3xl" />
      <div className="pointer-events-none absolute left-1/3 -bottom-24 w-64 h-64 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Link
              href={isAdmin ? "/admin" : "/"}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-indigo-100 text-xs font-semibold ring-1 ring-white/15 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isAdmin ? "กลับหน้าภาพรวม" : "กลับหน้าปฏิทิน"}</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/15 text-cyan-200 text-xs font-semibold ring-1 ring-cyan-400/30">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>Smart Room Reservation</span>
            </span>

            {/* ปุ่มสลับ Light / Dark Mode */}
            <button
              type="button"
              onClick={toggleTheme}
              title={
                theme === "dark" ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"
              }
              aria-label="สลับโหมดแสงสว่าง"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-amber-300 dark:text-cyan-300 ring-1 ring-white/15 transition cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
            จองห้องประชุมออนไลน์
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200/85 mt-1.5 max-w-2xl leading-relaxed">
            เลือกช่วงวันที่และช่วงเวลาที่ต้องการ ระบบจะคัดกรองแสดง{" "}
            <strong className="text-cyan-200">
              เฉพาะห้องประชุมที่ว่างพร้อมใช้งาน
            </strong>{" "}
            พร้อมรูปภาพให้เลือกดู (สามารถจอง{" "}
            <strong className="text-emerald-200">
              1 วัน หลายช่วงเวลาในห้องเดียวกัน
            </strong>{" "}
            ได้ในครั้งเดียว)
          </p>
        </div>

        {/* Mode Switcher + Available Rooms Indicator */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/10 backdrop-blur-md ring-1 ring-white/15">
            <button
              type="button"
              onClick={() => onViewChange("FORM")}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeView === "FORM"
                  ? "bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-md"
                  : "text-indigo-100 hover:bg-white/10"
              }`}
            >
              <CalendarPlus className="w-4 h-4" />
              <span>จองห้องประชุม</span>
            </button>

            <button
              type="button"
              onClick={() => onViewChange("HISTORY")}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeView === "HISTORY"
                  ? "bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-md"
                  : "text-indigo-100 hover:bg-white/10"
              }`}
            >
              <History className="w-4 h-4" />
              <span>รายการจองของฉัน</span>
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-white/20 text-white tabular-nums">
                {myBookingsCount}
              </span>
            </button>
          </div>

          <div className="inline-flex items-center justify-center gap-2 text-xs text-emerald-200 bg-emerald-500/15 px-3.5 py-1.5 rounded-xl ring-1 ring-emerald-400/25">
            <DoorOpen className="w-3.5 h-3.5 text-emerald-300" />
            <span>
              ห้องว่างช่วงเวลานี้:{" "}
              <strong className="text-white tabular-nums">
                {availableCount}
              </strong>{" "}
              / {totalActiveRoomsCount} ห้อง
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
          </div>
        </div>
      </div>
    </section>
  );
}

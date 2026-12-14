"use client";

import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  Search,
  CheckCircle2,
  Hourglass,
  MonitorSpeaker,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { Booking } from "@/types/meeting";

interface BookingScheduleListProps {
  bookings: Booking[];
  selectedDate: string;
  statusFilter: "ALL" | "APPROVED" | "PENDING";
  searchQuery: string;
  hasActiveFilters: boolean;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (status: "ALL" | "APPROVED" | "PENDING") => void;
  onResetFilters: () => void;
  onSelectBooking: (booking: Booking) => void;
}

export default function BookingScheduleList({
  bookings,
  selectedDate,
  statusFilter,
  searchQuery,
  hasActiveFilters,
  onSearchChange,
  onStatusFilterChange,
  onResetFilters,
  onSelectBooking,
}: BookingScheduleListProps) {
  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatThaiDate = (isoOrDateStr: string) =>
    new Date(isoOrDateStr).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="lg:col-span-5 bg-white/95 backdrop-blur-xl rounded-3xl ring-1 ring-slate-900/5 shadow-[0_12px_40px_-12px_rgba(15,23,42,0.08)] p-5 sm:p-7 flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {selectedDate
                ? `รายการวันที่ ${formatThaiDate(selectedDate)}`
                : "ตารางการจองทั้งหมด"}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            แสดง <strong className="text-indigo-600">{bookings.length}</strong>{" "}
            รายการ • คลิกการ์ดเพื่อดูรายละเอียด
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> ล้างตัวกรอง
          </button>
        )}
      </div>

      {/* ช่องค้นหา + แท็บสถานะ */}
      <div className="space-y-2.5 mb-5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาหัวข้อประชุม, ผู้จอง, หน่วยงาน..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50/80 ring-1 ring-slate-200/80 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl">
          {[
            { key: "ALL", label: "ทั้งหมด" },
            { key: "APPROVED", label: "อนุมัติแล้ว" },
            { key: "PENDING", label: "รออนุมัติ" },
          ].map((tab) => (
            <button
              type="button"
              key={tab.key}
              onClick={() =>
                onStatusFilterChange(tab.key as "ALL" | "APPROVED" | "PENDING")
              }
              className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* รายการจอง */}
      <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
        {bookings.length === 0 ? (
          <div className="text-center py-14 px-5 rounded-3xl bg-gradient-to-b from-slate-50 via-indigo-50/30 to-cyan-50/30 border border-dashed border-indigo-200/70">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-cyan-500/15 ring-1 ring-indigo-200/60 flex items-center justify-center mx-auto mb-3 text-indigo-600">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-700">
              ไม่มีรายการจองในช่วงเวลานี้
            </p>
            <p className="text-xs text-slate-400 mt-1">
              เลือกวันที่อื่นบนปฏิทิน หรือเข้าสู่ระบบเพื่อสร้างรายการจองใหม่
            </p>
          </div>
        ) : (
          bookings.map((booking) => (
            <div
              key={booking.id}
              onClick={() => onSelectBooking(booking)}
              className="group p-4 rounded-2xl bg-gradient-to-br from-white via-white to-indigo-50/25 hover:to-cyan-50/35 ring-1 ring-slate-200/80 hover:ring-indigo-300 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-semibold text-white px-2.5 py-0.5 rounded-full bg-gradient-to-r ${
                    booking.room.colorTheme || "from-indigo-600 to-violet-600"
                  }`}
                >
                  {booking.room.name}
                </span>

                {booking.status === "APPROVED" ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> อนุมัติแล้ว
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full shrink-0">
                    <Hourglass className="w-3 h-3" /> รออนุมัติ
                  </span>
                )}
              </div>

              <h3 className="font-bold text-sm text-slate-900 mt-2.5 group-hover:text-indigo-600 transition-colors line-clamp-1">
                {booking.title}
              </h3>

              <div className="mt-2 space-y-1 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>
                    {formatThaiDate(booking.startTime)} •{" "}
                    <strong className="text-slate-800 font-semibold">
                      {formatTime(booking.startTime)} -{" "}
                      {formatTime(booking.endTime)} น.
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                  <span className="truncate">
                    {booking.bookedBy}
                    {booking.department ? ` • ${booking.department}` : ""} (
                    {booking.attendees} คน)
                  </span>
                </div>
              </div>

              {booking.equipments.length > 0 && (
                <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                  <MonitorSpeaker className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {booking.equipments.map((eq) => (
                    <span
                      key={eq.equipment.id}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-indigo-50/80 text-indigo-700"
                    >
                      {eq.equipment.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

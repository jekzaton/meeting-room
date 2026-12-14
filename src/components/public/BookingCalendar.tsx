"use client";

import { useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
} from "lucide-react";
import type { Booking } from "@/types/meeting";

const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];
const THAI_DAYS = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

interface BookingCalendarProps {
  currentMonth: Date;
  selectedDate: string;
  todayStr: string;
  bookingsByDate: Record<string, Booking[]>;
  onChangeMonth: (nextMonth: Date) => void;
  onSelectDate: (dateStr: string) => void;
  onGoToday: () => void;
}

export default function BookingCalendar({
  currentMonth,
  selectedDate,
  todayStr,
  bookingsByDate,
  onChangeMonth,
  onSelectDate,
  onGoToday,
}: BookingCalendarProps) {
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstDayIndex; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [currentMonth]);

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="lg:col-span-7 bg-white/95 backdrop-blur-xl rounded-3xl ring-1 ring-slate-900/5 shadow-[0_12px_40px_-12px_rgba(15,23,42,0.08)] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/25">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-800 bg-clip-text text-transparent">
              {THAI_MONTHS[currentMonth.getMonth()]}{" "}
              {currentMonth.getFullYear() + 543}
            </h2>
            <p className="text-xs text-slate-500">
              คลิกวันที่บนปฏิทินเพื่อกรองรายการจองห้องประชุม
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-2xl">
          <button
            type="button"
            onClick={onGoToday}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white text-indigo-700 shadow-2xs hover:bg-indigo-50 transition cursor-pointer"
          >
            วันนี้
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeMonth(
                new Date(
                  currentMonth.getFullYear(),
                  currentMonth.getMonth() - 1,
                  1,
                ),
              )
            }
            className="p-2 rounded-xl hover:bg-white text-slate-600 transition cursor-pointer"
            aria-label="เดือนก่อนหน้า"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeMonth(
                new Date(
                  currentMonth.getFullYear(),
                  currentMonth.getMonth() + 1,
                  1,
                ),
              )
            }
            className="p-2 rounded-xl hover:bg-white text-slate-600 transition cursor-pointer"
            aria-label="เดือนถัดไป"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* หัวตารางวันในสัปดาห์ */}
      <div className="grid grid-cols-7 gap-1.5 mb-2">
        {THAI_DAYS.map((day, idx) => (
          <div
            key={day}
            className={`text-center text-xs font-bold py-2 rounded-xl ${
              idx === 0
                ? "text-rose-600 bg-rose-50/70"
                : idx === 6
                  ? "text-indigo-600 bg-indigo-50/70"
                  : "text-slate-500 bg-slate-50"
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* ช่องวันที่ */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {calendarDays.map((dateObj, idx) => {
          if (!dateObj) {
            return (
              <div
                key={`empty-${idx}`}
                className="h-20 sm:h-24 rounded-2xl bg-slate-50/40"
              />
            );
          }

          const dStr = toDateStr(dateObj);
          const dayBookings = bookingsByDate[dStr] || [];
          const isToday = Boolean(todayStr) && dStr === todayStr;
          const isSelected = dStr === selectedDate;

          return (
            <button
              type="button"
              key={dStr}
              onClick={() => onSelectDate(isSelected ? "" : dStr)}
              className={`h-20 sm:h-24 p-2 rounded-2xl flex flex-col justify-between text-left transition-all duration-150 cursor-pointer ${
                isSelected
                  ? "bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-lg shadow-indigo-500/30 scale-[1.02]"
                  : isToday
                    ? "bg-gradient-to-br from-indigo-50 to-cyan-50/70 ring-2 ring-indigo-500/40 text-indigo-950"
                    : "bg-slate-50/60 hover:bg-white hover:ring-1 hover:ring-indigo-200 text-slate-700"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-xs sm:text-sm font-bold tabular-nums ${
                    isSelected ? "text-white" : isToday ? "text-indigo-600" : ""
                  }`}
                >
                  {dateObj.getDate()}
                </span>
                {dayBookings.length > 0 && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full tabular-nums ${
                      isSelected
                        ? "bg-white/25 text-white"
                        : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    {dayBookings.length}
                  </span>
                )}
              </div>

              <div className="space-y-1 w-full overflow-hidden">
                {dayBookings.slice(0, 2).map((b) => (
                  <div
                    key={b.id}
                    className={`text-[10px] truncate px-1.5 py-0.5 rounded-md font-medium ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-700 shadow-2xs"
                    }`}
                  >
                    {formatTime(b.startTime)} {b.title}
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

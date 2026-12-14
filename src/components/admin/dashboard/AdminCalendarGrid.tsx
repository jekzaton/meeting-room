"use client";

import { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Calendar as CalendarIcon,
  Clock,
  DoorOpen,
  X,
  Building2,
  User,
  CheckCircle2,
  Sparkles,
  MapPin,
  Users,
} from "lucide-react";
import {
  type CalendarBookingItem,
  type CalendarRoomItem,
  resolveRoomGradient,
} from "./types";

interface AdminCalendarGridProps {
  bookings: CalendarBookingItem[];
  rooms: CalendarRoomItem[];
  onSelectBooking: (booking: CalendarBookingItem) => void;
}

interface WeekSegment {
  booking: CalendarBookingItem;
  startCol: number; // 0 (อา.) - 6 (ส.)
  span: number; // 1 - 7
  lane: number; // 0, 1, 2...
  continuesLeft: boolean;
  continuesRight: boolean;
}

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

const WEEKDAY_HEADERS = [
  { short: "อา.", full: "อาทิตย์", isWeekend: true },
  { short: "จ.", full: "จันทร์", isWeekend: false },
  { short: "อ.", full: "อังคาร", isWeekend: false },
  { short: "พ.", full: "พุธ", isWeekend: false },
  { short: "พฤ.", full: "พฤหัสบดี", isWeekend: false },
  { short: "ศ.", full: "ศุกร์", isWeekend: false },
  { short: "ส.", full: "เสาร์", isWeekend: true },
];

function toLocalDayTimestamp(dateInput: Date | string): number {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function formatTimeShort(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const MAX_VISIBLE_LANES = 4;

export default function AdminCalendarGrid({
  bookings,
  rooms,
  onSelectBooking,
}: AdminCalendarGridProps) {
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedRoomId, setSelectedRoomId] = useState<string>("ALL");
  const [daySummaryModal, setDaySummaryModal] = useState<{
    date: Date;
    items: CalendarBookingItem[];
  } | null>(null);

  const today = useMemo(() => new Date(), []);

  // สร้างรายการปี ค.ศ. (แสดงผลเป็น พ.ศ. ครอบคลุมย้อนหลัง 3 ปี ถึงล่วงหน้า 3 ปี + ปีที่มีข้อมูลการจอง)
  const availableYears = useMemo(() => {
    const baseYear = new Date().getFullYear();
    const yearSet = new Set<number>();
    for (let y = baseYear - 3; y <= baseYear + 3; y++) {
      yearSet.add(y);
    }
    bookings.forEach((b) => {
      const y = new Date(b.startTime).getFullYear();
      if (!Number.isNaN(y)) yearSet.add(y);
    });
    yearSet.add(currentDate.getFullYear());
    return Array.from(yearSet).sort((a, b) => a - b);
  }, [bookings, currentDate]);

  // ห้องประชุมที่เปิดใช้งานปกติ (AVAILABLE)
  const activeRooms = useMemo(
    () => rooms.filter((r) => r.status === "AVAILABLE"),
    [rooms],
  );

  // จับคู่สีประจำห้องประชุมแต่ละห้อง
  const roomGradientMap = useMemo(() => {
    const map = new Map<string, string>();
    rooms.forEach((room, idx) => {
      map.set(room.id, resolveRoomGradient(room, idx));
    });
    return map;
  }, [rooms]);

  // กรองเฉพาะรายการที่ "อนุมัติแล้ว (APPROVED)" และตรงกับห้องประชุมที่เลือก
  const approvedBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (b.status !== "APPROVED") return false;
      if (selectedRoomId !== "ALL" && b.roomId !== selectedRoomId) {
        return false;
      }
      return true;
    });
  }, [bookings, selectedRoomId]);

  // รายการที่อนุมัติแล้วทั้งหมด (ไม่กรองห้อง) เพื่อใช้นับจำนวนห้องว่างต่อวันได้แม่นยำ
  const allApprovedBookings = useMemo(
    () => bookings.filter((b) => b.status === "APPROVED"),
    [bookings],
  );

  // สร้างตารางสัปดาห์ (Weeks x 7 Days) ของเดือนที่เลือก
  const calendarWeeks = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startOffset = firstDayOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    const totalDaysNeeded = startOffset + lastDayOfMonth.getDate();
    const totalWeeks = Math.ceil(totalDaysNeeded / 7);

    const weeks: Date[][] = [];
    for (let w = 0; w < totalWeeks; w++) {
      const days: Date[] = [];
      for (let d = 0; d < 7; d++) {
        days.push(
          new Date(
            gridStart.getFullYear(),
            gridStart.getMonth(),
            gridStart.getDate() + w * 7 + d,
          ),
        );
      }
      weeks.push(days);
    }
    return weeks;
  }, [currentDate]);

  // คำนวณแถบการจองพาดข้ามวัน (Multi-day Spanning Segments) แยกตามแต่ละสัปดาห์
  const weeklyLayouts = useMemo(() => {
    return calendarWeeks.map((weekDays) => {
      const weekStartTs = toLocalDayTimestamp(weekDays[0]);
      const weekEndTs = toLocalDayTimestamp(weekDays[6]);

      const overlapping: Omit<WeekSegment, "lane">[] = [];

      for (const booking of approvedBookings) {
        const bStartTs = toLocalDayTimestamp(booking.startTime);
        const endObj = new Date(booking.endTime);
        const adjustedEndObj =
          endObj.getHours() === 0 &&
          endObj.getMinutes() === 0 &&
          endObj.getSeconds() === 0 &&
          toLocalDayTimestamp(endObj) > bStartTs
            ? new Date(
                endObj.getFullYear(),
                endObj.getMonth(),
                endObj.getDate() - 1,
              )
            : endObj;
        const bEndTs = Math.max(bStartTs, toLocalDayTimestamp(adjustedEndObj));

        if (bStartTs <= weekEndTs && bEndTs >= weekStartTs) {
          const clampedStartTs = Math.max(bStartTs, weekStartTs);
          const clampedEndTs = Math.min(bEndTs, weekEndTs);

          const startCol = Math.round(
            (clampedStartTs - weekStartTs) / 86400000,
          );
          const endCol = Math.round((clampedEndTs - weekStartTs) / 86400000);
          const span = Math.max(1, endCol - startCol + 1);

          overlapping.push({
            booking,
            startCol,
            span,
            continuesLeft: bStartTs < weekStartTs,
            continuesRight: bEndTs > weekEndTs,
          });
        }
      }

      overlapping.sort((a, b) => {
        if (a.startCol !== b.startCol) return a.startCol - b.startCol;
        if (b.span !== a.span) return b.span - a.span;
        return (
          new Date(a.booking.startTime).getTime() -
          new Date(b.booking.startTime).getTime()
        );
      });

      const laneOccupancy: boolean[][] = [];
      const segments: WeekSegment[] = [];

      for (const seg of overlapping) {
        let assignedLane = 0;
        while (true) {
          if (!laneOccupancy[assignedLane]) {
            laneOccupancy[assignedLane] = Array(7).fill(false);
          }
          let conflict = false;
          for (let c = seg.startCol; c < seg.startCol + seg.span; c++) {
            if (laneOccupancy[assignedLane][c]) {
              conflict = true;
              break;
            }
          }
          if (!conflict) {
            for (let c = seg.startCol; c < seg.startCol + seg.span; c++) {
              laneOccupancy[assignedLane][c] = true;
            }
            break;
          }
          assignedLane++;
        }
        segments.push({ ...seg, lane: assignedLane });
      }

      const dayAllBookings: CalendarBookingItem[][] = Array.from(
        { length: 7 },
        (_, colIdx) =>
          segments
            .filter((s) => colIdx >= s.startCol && colIdx < s.startCol + s.span)
            .map((s) => s.booking),
      );

      const dayFreeRoomsCount: number[] = weekDays.map((dayObj) => {
        const dayTs = toLocalDayTimestamp(dayObj);
        const busyRoomIds = new Set<string>();
        for (const b of allApprovedBookings) {
          const sTs = toLocalDayTimestamp(b.startTime);
          const eTs = Math.max(sTs, toLocalDayTimestamp(b.endTime));
          if (dayTs >= sTs && dayTs <= eTs) {
            busyRoomIds.add(b.roomId);
          }
        }
        return activeRooms.filter((r) => !busyRoomIds.has(r.id)).length;
      });

      const hiddenCountPerDay: number[] = Array.from(
        { length: 7 },
        (_, colIdx) =>
          segments.filter(
            (s) =>
              s.lane >= MAX_VISIBLE_LANES &&
              colIdx >= s.startCol &&
              colIdx < s.startCol + s.span,
          ).length,
      );

      const visibleSegments = segments.filter(
        (s) => s.lane < MAX_VISIBLE_LANES,
      );
      const maxVisibleLaneUsed = visibleSegments.reduce(
        (max, s) => Math.max(max, s.lane + 1),
        0,
      );

      return {
        weekDays,
        visibleSegments,
        maxVisibleLaneUsed,
        hiddenCountPerDay,
        dayAllBookings,
        dayFreeRoomsCount,
      };
    });
  }, [calendarWeeks, approvedBookings, allApprovedBookings, activeRooms]);

  const handlePrevMonth = () => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  };

  const handleSelectMonth = (monthIndex: number) => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), monthIndex, 1));
  };

  const handleSelectYear = (yearAD: number) => {
    setCurrentDate((prev) => new Date(yearAD, prev.getMonth(), 1));
  };

  const handleGoToday = () => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const thaiYear = currentDate.getFullYear() + 543;
  const thaiMonthName = THAI_MONTHS[currentDate.getMonth()];

  const freeRoomsInSelectedDay = useMemo(() => {
    if (!daySummaryModal) return [];
    const busyIds = new Set(daySummaryModal.items.map((b) => b.roomId));
    return activeRooms.filter((r) => !busyIds.has(r.id));
  }, [daySummaryModal, activeRooms]);

  return (
    <div className="rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_16px_45px_-15px_rgba(15,23,42,0.1)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] overflow-hidden">
      {/* Top Gradient Hairline */}
      <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500" />

      {/* Calendar Toolbar + Room Color Legend */}
      <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-white/10 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* เดือนและปี พ.ศ. */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25 flex items-center justify-center shrink-0">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {thaiMonthName} {thaiYear}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/25">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>แสดงเฉพาะรายการอนุมัติแล้ว</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                ตรวจสอบตารางการใช้ห้องประชุมและวันว่าง •
                คลิกที่แถบสีเพื่อดูรายละเอียดผู้จอง
                หรือคลิกช่องวันที่เพื่อเช็กห้องว่าง
              </p>
            </div>
          </div>

          {/* แถบเลือก เดือน + ปี พ.ศ. + ปุ่ม < วันนี้ > */}
          <div className="flex flex-wrap items-center gap-2.5 self-start xl:self-auto">
            {/* ตัวเลือก เดือน + ปี พ.ศ. */}
            <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 ring-1 ring-slate-200/70 dark:ring-white/10">
              {/* Dropdown เลือกเดือน */}
              <div className="relative">
                <select
                  aria-label="เลือกเดือน"
                  value={currentDate.getMonth()}
                  onChange={(e) => handleSelectMonth(Number(e.target.value))}
                  className="appearance-none pl-3.5 pr-8 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-100 ring-1 ring-slate-200/80 dark:ring-white/10 hover:ring-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition cursor-pointer"
                >
                  {THAI_MONTHS.map((mName, idx) => (
                    <option key={mName} value={idx}>
                      {mName}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-2" />
              </div>

              {/* Dropdown เลือกปี พ.ศ. */}
              <div className="relative">
                <select
                  aria-label="เลือกปี พ.ศ."
                  value={currentDate.getFullYear()}
                  onChange={(e) => handleSelectYear(Number(e.target.value))}
                  className="appearance-none pl-3.5 pr-8 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-xs font-bold text-indigo-700 dark:text-cyan-300 ring-1 ring-slate-200/80 dark:ring-white/10 hover:ring-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition cursor-pointer tabular-nums"
                >
                  {availableYears.map((yAD) => (
                    <option key={yAD} value={yAD}>
                      พ.ศ. {yAD + 543}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400 pointer-events-none absolute right-2.5 top-2" />
              </div>
            </div>

            {/* ปุ่มเลื่อนเดือน < วันนี้ > */}
            <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 ring-1 ring-slate-200/70 dark:ring-white/10">
              <button
                type="button"
                onClick={handlePrevMonth}
                title="เดือนก่อนหน้า"
                aria-label="เดือนก่อนหน้า"
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleGoToday}
                className="px-4 py-1.5 rounded-xl text-xs font-bold text-indigo-700 dark:text-cyan-300 hover:bg-white dark:hover:bg-slate-700 transition cursor-pointer"
              >
                วันนี้
              </button>

              <button
                type="button"
                onClick={handleNextMonth}
                title="เดือนถัดไป"
                aria-label="เดือนถัดไป"
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* แถบสีแยกตามห้องประชุม (คลิกเพื่อกรองดูตารางรายห้อง) */}
        <div className="pt-1 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedRoomId("ALL")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedRoomId === "ALL"
                ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700"
            }`}
          >
            <DoorOpen className="w-3.5 h-3.5" />
            <span>ทุกห้องประชุม ({rooms.length})</span>
          </button>

          {rooms.map((room, idx) => {
            const gradient = resolveRoomGradient(room, idx);
            const isSelected = selectedRoomId === room.id;

            return (
              <button
                type="button"
                key={room.id}
                onClick={() =>
                  setSelectedRoomId((prev) =>
                    prev === room.id ? "ALL" : room.id,
                  )
                }
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isSelected
                    ? `bg-gradient-to-r ${gradient} text-white shadow-sm ring-2 ring-offset-1 ring-indigo-500/40 dark:ring-offset-slate-900`
                    : "bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 ring-1 ring-slate-200/80 dark:ring-white/10 hover:bg-white dark:hover:bg-slate-800"
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    isSelected ? "bg-white" : `bg-gradient-to-r ${gradient}`
                  }`}
                />
                <span className="truncate max-w-[200px]">{room.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div className="overflow-x-auto">
        <div className="min-w-[920px]">
          {/* Weekday Header */}
          <div className="grid grid-cols-7 border-b border-slate-200/80 dark:border-white/10 bg-slate-50/95 dark:bg-slate-950/75">
            {WEEKDAY_HEADERS.map((day) => (
              <div
                key={day.short}
                className={`py-3 px-2 text-center text-xs font-bold tracking-wide ${
                  day.isWeekend
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {day.full}
              </div>
            ))}
          </div>

          {/* Month Weeks */}
          <div className="divide-y divide-slate-200/75 dark:divide-white/10">
            {weeklyLayouts.map((week, weekIdx) => {
              const minRowsHeight = Math.max(
                104,
                week.maxVisibleLaneUsed * 33 + 28,
              );

              return (
                <div
                  key={weekIdx}
                  className="relative"
                  style={{ minHeight: `${minRowsHeight + 40}px` }}
                >
                  {/* Layer 1: พื้นหลังช่องวันทั้ง 7 ช่อง + ป้ายบอกจำนวนห้องว่าง */}
                  <div className="grid grid-cols-7 divide-x divide-slate-200/75 dark:divide-white/10 absolute inset-0">
                    {week.weekDays.map((dayObj, colIdx) => {
                      const isCurrentMonth =
                        dayObj.getMonth() === currentDate.getMonth();
                      const isToday = isSameDay(dayObj, today);
                      const isWeekend = colIdx === 0 || colIdx === 6;
                      const freeCount = week.dayFreeRoomsCount[colIdx];
                      const totalAvailableRooms = activeRooms.length;

                      return (
                        <div
                          key={colIdx}
                          onClick={() =>
                            setDaySummaryModal({
                              date: dayObj,
                              items: week.dayAllBookings[colIdx],
                            })
                          }
                          title="คลิกเพื่อดูสรุปห้องประชุมที่ว่างและรายการจองของวันนี้"
                          className={`p-2.5 transition-colors cursor-pointer group/cell ${
                            !isCurrentMonth
                              ? "bg-slate-50/80 dark:bg-slate-950/60 hover:bg-slate-100/80 dark:hover:bg-slate-900/80"
                              : isToday
                                ? "bg-indigo-50/55 dark:bg-indigo-950/35 hover:bg-indigo-50/85 dark:hover:bg-indigo-950/50"
                                : isWeekend
                                  ? "bg-slate-50/35 dark:bg-slate-900/50 hover:bg-slate-100/60 dark:hover:bg-slate-800/60"
                                  : "bg-white dark:bg-slate-900/85 hover:bg-indigo-50/30 dark:hover:bg-slate-800/70"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`w-7 h-7 rounded-xl text-xs font-bold flex items-center justify-center tabular-nums ${
                                isToday
                                  ? "bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-sm shadow-indigo-500/30"
                                  : !isCurrentMonth
                                    ? "text-slate-400 dark:text-slate-600"
                                    : isWeekend
                                      ? "text-rose-600 dark:text-rose-400"
                                      : "text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {dayObj.getDate()}
                            </span>

                            {/* ป้ายบอกห้องว่างในวันนั้น */}
                            {isCurrentMonth && totalAvailableRooms > 0 && (
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg tabular-nums transition-opacity ${
                                  freeCount === 0
                                    ? "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300"
                                    : freeCount === totalAvailableRooms
                                      ? "bg-emerald-50/90 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 opacity-75 group-hover/cell:opacity-100"
                                      : "bg-teal-50 dark:bg-cyan-500/15 text-teal-700 dark:text-cyan-300"
                                }`}
                              >
                                {freeCount === 0
                                  ? "เต็มทุกห้อง"
                                  : `ว่าง ${freeCount} ห้อง`}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Layer 2: แถบรายการจองที่อนุมัติแล้ว (พาดข้ามหลายวันเป็นแถบเดียวกัน) */}
                  <div className="pointer-events-none relative z-10 pt-11 pb-2.5 px-1.5">
                    <div
                      className="grid grid-cols-7 gap-y-1.5"
                      style={{
                        gridAutoRows: "28px",
                      }}
                    >
                      {week.visibleSegments.map((seg) => {
                        const { booking } = seg;
                        const gradient =
                          roomGradientMap.get(booking.roomId) ||
                          "from-indigo-600 to-cyan-600";

                        return (
                          <button
                            type="button"
                            key={`${booking.id}-w${weekIdx}-c${seg.startCol}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectBooking(booking);
                            }}
                            style={{
                              gridColumn: `${seg.startCol + 1} / span ${seg.span}`,
                              gridRow: seg.lane + 1,
                            }}
                            title={`${formatTimeShort(booking.startTime)} น. • ${booking.title} (${booking.room.name} - ${booking.bookedBy})`}
                            className={`pointer-events-auto group mx-0.5 h-[28px] px-2 flex items-center gap-1.5 text-left text-[11px] text-white bg-gradient-to-r ${gradient} hover:brightness-110 hover:shadow-md ring-1 ring-inset ring-white/20 shadow-xs transition-all cursor-pointer overflow-hidden ${
                              seg.continuesLeft
                                ? "rounded-l-none ml-0 border-l-2 border-white/70"
                                : "rounded-l-xl"
                            } ${
                              seg.continuesRight
                                ? "rounded-r-none mr-0 border-r-2 border-white/70"
                                : "rounded-r-xl"
                            }`}
                          >
                            {!seg.continuesLeft && (
                              <span className="text-[10px] font-bold font-mono bg-black/25 text-white/95 px-1.5 py-0.5 rounded-md leading-none shrink-0 tabular-nums">
                                {formatTimeShort(booking.startTime)}
                              </span>
                            )}

                            <span className="truncate font-semibold tracking-tight flex-1 min-w-0">
                              {booking.title}
                            </span>

                            {seg.span >= 2 && !seg.continuesRight && (
                              <span className="text-[10px] font-bold font-mono bg-white/20 text-white px-1.5 py-0.5 rounded-md leading-none shrink-0">
                                {booking.room.code}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* แถวปุ่ม "+N รายการเพิ่มเติม" กรณีวันนั้นมีรายการเกิน 4 แถว */}
                    {week.hiddenCountPerDay.some((c) => c > 0) && (
                      <div className="grid grid-cols-7 mt-1.5">
                        {week.hiddenCountPerDay.map((hiddenCount, colIdx) => (
                          <div key={colIdx} className="px-1">
                            {hiddenCount > 0 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDaySummaryModal({
                                    date: week.weekDays[colIdx],
                                    items: week.dayAllBookings[colIdx],
                                  });
                                }}
                                className="pointer-events-auto w-full py-1 px-2 rounded-xl text-[10px] font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50/90 dark:bg-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 ring-1 ring-indigo-500/20 transition cursor-pointer text-center"
                              >
                                +{hiddenCount} รายการเพิ่มเติม
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal สรุปห้องว่าง & รายการประชุมทั้งหมดของวันที่คลิกเลือก */}
      {daySummaryModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setDaySummaryModal(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#0F2942] text-white flex items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-cyan-200 text-[11px] font-semibold mb-1.5">
                  <Sparkles className="w-3 h-3" /> ตารางการใช้ห้องประชุมประจำวัน
                </div>
                <h3 className="text-base sm:text-lg font-bold">
                  วัน
                  {daySummaryModal.date.toLocaleDateString("th-TH", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDaySummaryModal(null)}
                aria-label="ปิดหน้าต่าง"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto space-y-5">
              {/* ส่วนที่ 1: ห้องประชุมที่ว่างในวันนี้ */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    ห้องประชุมที่ว่างทั้งวัน ({freeRoomsInSelectedDay.length}{" "}
                    ห้อง)
                  </span>
                </h4>

                {freeRoomsInSelectedDay.length === 0 ? (
                  <p className="text-xs text-slate-400 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                    ทุกห้องประชุมมีการจองใช้งานในวันนี้
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {freeRoomsInSelectedDay.map((room) => (
                      <div
                        key={room.id}
                        className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 ring-1 ring-emerald-200/80 dark:ring-emerald-500/25 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {room.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 shrink-0" />
                              {room.location}
                            </span>
                            <span className="inline-flex items-center gap-1 shrink-0">
                              <Users className="w-3 h-3" />
                              {room.capacity}
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-600 text-white shrink-0">
                          ว่าง
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ส่วนที่ 2: รายการประชุมที่อนุมัติแล้วในวันนี้ */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-white/10">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-cyan-300 flex items-center gap-1.5">
                  <CalendarIcon className="w-4 h-4" />
                  <span>
                    รายการประชุมที่อนุมัติแล้ว ({daySummaryModal.items.length}{" "}
                    รายการ)
                  </span>
                </h4>

                {daySummaryModal.items.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-white/10">
                    ไม่มีรายการประชุมในวันนี้ —
                    ห้องประชุมว่างพร้อมให้บริการทุกห้อง
                  </p>
                ) : (
                  <div className="space-y-2">
                    {daySummaryModal.items.map((item) => {
                      const gradient =
                        roomGradientMap.get(item.roomId) ||
                        "from-indigo-600 to-cyan-600";
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => {
                            setDaySummaryModal(null);
                            onSelectBooking(item);
                          }}
                          className="w-full p-3.5 rounded-2xl text-left bg-slate-50 dark:bg-slate-800/80 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 ring-1 ring-slate-200/80 dark:ring-white/10 transition cursor-pointer space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold text-white bg-gradient-to-r ${gradient}`}
                            >
                              {item.room.name}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-indigo-600 dark:text-cyan-300">
                              <Clock className="w-3 h-3" />
                              {formatTimeShort(item.startTime)} –{" "}
                              {formatTimeShort(item.endTime)} น.
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <User className="w-3 h-3" /> {item.bookedBy}
                            </span>
                            {item.department && (
                              <span className="inline-flex items-center gap-1 truncate">
                                <Building2 className="w-3 h-3" />{" "}
                                {item.department}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

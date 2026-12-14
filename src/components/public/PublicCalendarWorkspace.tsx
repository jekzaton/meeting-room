"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  RefreshCw,
  DoorOpen,
  CalendarCheck2,
  CheckCircle2,
  CalendarPlus,
  Sparkles,
} from "lucide-react";
import { apiClient } from "@/lib/axios";
import { notify } from "@/lib/toast";
import AdminCalendarGrid from "@/components/admin/dashboard/AdminCalendarGrid";
import PublicBookingReadOnlyModal from "./PublicBookingReadOnlyModal";
import type {
  CalendarBookingItem,
  CalendarRoomItem,
} from "@/components/admin/dashboard/types";

interface PublicCalendarWorkspaceProps {
  initialBookings: CalendarBookingItem[];
  rooms: CalendarRoomItem[];
  deptPhoneRecord: Record<string, string>;
  isLoggedIn: boolean;
}

export default function PublicCalendarWorkspace({
  initialBookings,
  rooms,
  deptPhoneRecord,
  isLoggedIn,
}: PublicCalendarWorkspaceProps) {
  const [bookings, setBookings] =
    useState<CalendarBookingItem[]>(initialBookings);
  const [selectedBooking, setSelectedBooking] =
    useState<CalendarBookingItem | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const { data } = await apiClient.get<
        Array<{
          id: string;
          title: string;
          description: string | null;
          startTime: string;
          endTime: string;
          attendees: number;
          status: CalendarBookingItem["status"];
          bookedBy: string;
          department: string | null;
          internalPhone?: string | null;
          roomId: string;
          room: CalendarRoomItem;
          equipments: {
            equipment: { id: string; name: string };
            quantity: number;
          }[];
        }>
      >("/bookings", { params: { status: "APPROVED" } });

      const mapped: CalendarBookingItem[] = data.map((b) => {
        const deptName = b.department?.trim() || null;
        const resolvedInternalPhone =
          b.internalPhone ||
          (deptName ? deptPhoneRecord[deptName] || null : null);

        return {
          id: b.id,
          title: b.title,
          description: b.description ?? null,
          startTime: b.startTime,
          endTime: b.endTime,
          attendees: b.attendees,
          status: b.status,
          bookedBy: b.bookedBy,
          department: deptName,
          internalPhone: resolvedInternalPhone,
          userPhone: null,
          roomId: b.roomId,
          room: b.room,
          equipments: b.equipments || [],
        };
      });

      setBookings(mapped);
      notify.synced({
        title: "อัปเดตตารางปฏิทินล่าสุดแล้ว",
        description: `แสดงรายการประชุมที่อนุมัติแล้วทั้งหมด ${mapped.length} รายการ`,
        toastId: "public-calendar-refresh",
      });
    } catch (err) {
      notify.error({
        title: "ไม่สามารถอัปเดตข้อมูลได้",
        description:
          err instanceof Error
            ? err.message
            : "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์",
      });
    } finally {
      setIsRefreshing(false);
    }
  }, [deptPhoneRecord]);

  const stats = useMemo(() => {
    const today = new Date();
    const todayStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    ).getTime();
    const todayEnd = todayStart + 86400000 - 1;

    let todayMeetings = 0;
    const busyTodayRoomIds = new Set<string>();

    for (const b of bookings) {
      if (b.status !== "APPROVED") continue;
      const s = new Date(b.startTime).getTime();
      const e = new Date(b.endTime).getTime();
      if (s <= todayEnd && e >= todayStart) {
        todayMeetings++;
        busyTodayRoomIds.add(b.roomId);
      }
    }

    const availableRooms = rooms.filter((r) => r.status === "AVAILABLE");
    const freeTodayCount = availableRooms.filter(
      (r) => !busyTodayRoomIds.has(r.id),
    ).length;

    return {
      totalRooms: rooms.length,
      freeTodayCount,
      todayMeetings,
      totalApproved: bookings.filter((b) => b.status === "APPROVED").length,
    };
  }, [bookings, rooms]);

  const selectedRoomIndex = useMemo(() => {
    if (!selectedBooking) return 0;
    const idx = rooms.findIndex((r) => r.id === selectedBooking.roomId);
    return idx >= 0 ? idx : 0;
  }, [selectedBooking, rooms]);

  return (
    <div className="space-y-6">
      {/* 1. Hero Banner */}
      <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                Live Schedule • ปฏิทินการใช้ห้องประชุมโรงพยาบาลยางตลาด
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
              ตารางการใช้ห้องประชุมและสถานะห้องว่าง
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/85 mt-1">
              แสดงเฉพาะรายการที่ได้รับการอนุมัติแล้ว •
              คลิกที่แถบสีการจองเพื่อดูรายละเอียด
              หรือคลิกช่องวันที่เพื่อตรวจสอบห้องว่าง
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/20 text-white ring-1 ring-white/20 backdrop-blur-md transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 text-cyan-300 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>อัปเดตข้อมูลล่าสุด</span>
            </button>

            <Link
              href={
                isLoggedIn
                  ? "/admin/bookings"
                  : "/login?callbackUrl=/meeting-room/admin/bookings"
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 hover:brightness-110 shadow-lg shadow-indigo-950/40 ring-1 ring-white/25 transition"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>จองห้องประชุม</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. KPI Summary Cards (4 Cards) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ห้องประชุมทั้งหมด
            </p>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.totalRooms}
              </span>
              <span className="text-xs text-slate-500">ห้อง</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 flex items-center justify-center">
            <DoorOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ห้องว่างพร้อมใช้ (วันนี้)
            </p>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {stats.freeTodayCount}
              </span>
              <span className="text-xs text-slate-500">ห้อง</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              การประชุมวันนี้
            </p>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.todayMeetings}
              </span>
              <span className="text-xs text-slate-500">รายการ</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/20 flex items-center justify-center">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              อนุมัติใช้งานแล้วทั้งหมด
            </p>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.totalApproved}
              </span>
              <span className="text-xs text-slate-500">รายการ</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* 3. Monthly Calendar Grid (แสดงเฉพาะรายการที่อนุมัติแล้ว + แยกสีห้อง + แถบต่อเนื่องหลายวัน) */}
      <AdminCalendarGrid
        bookings={bookings}
        rooms={rooms}
        onSelectBooking={(booking) => setSelectedBooking(booking)}
      />

      {/* 4. Read-Only Booking Detail Modal (ดูได้อย่างเดียว) */}
      <PublicBookingReadOnlyModal
        booking={selectedBooking}
        roomIndex={selectedRoomIndex}
        onClose={() => setSelectedBooking(null)}
      />
    </div>
  );
}

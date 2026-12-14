"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  DoorOpen,
  Hourglass,
  CheckCircle2,
  RefreshCw,
  CalendarPlus,
  ShieldCheck,
  Building2,
} from "lucide-react";
import { apiClient } from "@/lib/axios";
import { notify } from "@/lib/toast";
import AdminCalendarGrid from "./AdminCalendarGrid";
import BookingDetailModal from "./BookingDetailModal";
import type {
  BookingStatusType,
  CalendarBookingItem,
  CalendarRoomItem,
} from "./types";

export interface AdminDashboardWorkspaceProps {
  userName: string;
  isAdmin: boolean;
  initialBookings: CalendarBookingItem[];
  rooms: CalendarRoomItem[];
}

export default function AdminDashboardWorkspace({
  userName,
  isAdmin,
  initialBookings,
  rooms,
}: AdminDashboardWorkspaceProps) {
  const [bookings, setBookings] =
    useState<CalendarBookingItem[]>(initialBookings);
  const [selectedBooking, setSelectedBooking] =
    useState<CalendarBookingItem | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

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
          status: BookingStatusType;
          bookedBy: string;
          department: string | null;
          internalPhone?: string | null;
          mobilePhone?: string | null;
          roomId: string;
          room: CalendarRoomItem;
          equipments: {
            equipment: { id: string; name: string };
            quantity: number;
          }[];
        }>
      >("/bookings");

      const mapped: CalendarBookingItem[] = data.map((b) => ({
        id: b.id,
        title: b.title,
        description: b.description ?? null,
        startTime: b.startTime,
        endTime: b.endTime,
        attendees: b.attendees,
        status: b.status,
        bookedBy: b.bookedBy,
        department: b.department ?? null,
        internalPhone: b.internalPhone ?? null,
        userPhone: b.mobilePhone ?? null,
        roomId: b.roomId,
        room: b.room,
        equipments: b.equipments || [],
      }));

      setBookings(mapped);
      notify.synced({
        title: "อัปเดตข้อมูลปฏิทินล่าสุดแล้ว",
        description: `ซิงค์รายการจองทั้งหมด ${mapped.length} รายการเรียบร้อย`,
        toastId: "admin-dashboard-refresh",
      });
    } catch (err) {
      notify.error({
        title: "ไม่สามารถอัปเดตข้อมูลได้",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเชื่อมต่อ",
      });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const handleUpdateStatus = async (id: string, status: BookingStatusType) => {
    try {
      setIsUpdatingStatus(true);
      const { data } = await apiClient.patch<{
        id: string;
        status: BookingStatusType;
        title: string;
      }>(`/bookings/${id}`, { status });

      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: data.status } : b)),
      );
      setSelectedBooking((prev) =>
        prev && prev.id === id ? { ...prev, status: data.status } : prev,
      );

      if (status === "APPROVED") {
        notify.approved({
          title: "อนุมัติรายการจองแล้ว",
          description: `อนุมัติรายการ "${data.title}" เรียบร้อยแล้ว`,
        });
      } else if (status === "REJECTED") {
        notify.rejected({
          title: "ไม่อนุมัติรายการจอง",
          description: `ปฏิเสธรายการ "${data.title}" เรียบร้อยแล้ว`,
        });
      }
    } catch (err) {
      notify.error({
        title: "อัปเดตสถานะไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการบันทึกสถานะ",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const stats = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).getTime();
    const todayEnd = todayStart + 86400000 - 1;

    let pendingCount = 0;
    let approvedCount = 0;
    let todayCount = 0;

    for (const b of bookings) {
      if (b.status === "PENDING") pendingCount++;
      if (b.status === "APPROVED") approvedCount++;
      if (b.status === "PENDING" || b.status === "APPROVED") {
        const s = new Date(b.startTime).getTime();
        const e = new Date(b.endTime).getTime();
        if (s <= todayEnd && e >= todayStart) {
          todayCount++;
        }
      }
    }

    return {
      totalRooms: rooms.length,
      availableRooms: rooms.filter((r) => r.status === "AVAILABLE").length,
      pendingCount,
      approvedCount,
      todayCount,
    };
  }, [bookings, rooms]);

  const selectedRoomIndex = useMemo(() => {
    if (!selectedBooking) return 0;
    const idx = rooms.findIndex((r) => r.id === selectedBooking.roomId);
    return idx >= 0 ? idx : 0;
  }, [selectedBooking, rooms]);

  return (
    <div className="space-y-6">
      {/* 1. Executive Welcome Banner */}
      <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {isAdmin
                  ? "Administrator Workspace"
                  : "Staff & Provider Workspace"}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
              สวัสดี, {userName}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200/85 mt-1 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>ภาพรวมและปฏิทินการใช้ห้องประชุม • โรงพยาบาลยางตลาด</span>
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
              <span>อัปเดตข้อมูล</span>
            </button>

            <Link
              href="/admin/booking"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 hover:brightness-110 shadow-lg shadow-indigo-950/40 ring-1 ring-white/25 transition"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>จองห้องประชุม</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. 4 Bento KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              การประชุมวันนี้
            </p>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.todayCount}
              </span>
              <span className="text-xs text-slate-500">รายการ</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md flex items-center justify-center">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
        </div>

        <Link
          href={isAdmin ? "/admin/manageBooking" : "#"}
          className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-amber-400/60 shadow-sm flex items-center justify-between transition"
        >
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              รอพิจารณาอนุมัติ
            </p>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {stats.pendingCount}
              </span>
              <span className="text-xs text-slate-500">รายการ</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md flex items-center justify-center">
            <Hourglass className="w-5 h-5" />
          </div>
        </Link>

        <div className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              อนุมัติใช้งานแล้ว
            </p>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {stats.approvedCount}
              </span>
              <span className="text-xs text-slate-500">รายการ</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ห้องประชุมพร้อมใช้
            </p>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.availableRooms}/{stats.totalRooms}
              </span>
              <span className="text-xs text-slate-500">ห้อง</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md flex items-center justify-center">
            <DoorOpen className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* 3. Monthly Calendar Grid */}
      <AdminCalendarGrid
        bookings={bookings}
        rooms={rooms}
        onSelectBooking={(booking) => setSelectedBooking(booking)}
      />

      {/* 4. Booking Detail Modal (พร้อมแกลเลอรีรูปภาพห้องประชุมด้านล่าง) */}
      <BookingDetailModal
        booking={selectedBooking}
        roomIndex={selectedRoomIndex}
        fallbackRoomImages={
          rooms.find((r) => r.id === selectedBooking?.roomId)?.images
        }
        isUpdatingStatus={isUpdatingStatus}
        onClose={() => setSelectedBooking(null)}
        onUpdateStatus={isAdmin ? handleUpdateStatus : undefined}
      />
    </div>
  );
}

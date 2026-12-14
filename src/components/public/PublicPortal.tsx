"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { meetingService } from "@/services/meetingService";
import type { Room, Booking } from "@/types/meeting";
import BookingHeroStats from "./BookingHeroStats";
import RoomStatusGrid from "./RoomStatusGrid";
import BookingCalendar from "./BookingCalendar";
import BookingScheduleList from "./BookingScheduleList";
import BookingDetailModal from "./BookingDetailModal";

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function PublicPortal({
  initialRooms,
  initialBookings,
}: {
  initialRooms: Room[];
  initialBookings: Booking[];
}) {
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [isSyncing, setIsSyncing] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedRoom, setSelectedRoom] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "APPROVED" | "PENDING"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);

  const syncLatestData = useCallback(async () => {
    try {
      setIsSyncing(true);
      const [latestRooms, latestBookings] = await Promise.all([
        meetingService.getRooms(),
        meetingService.getBookings(),
      ]);
<<<<<<< HEAD

      setRooms(
        latestRooms.map((r) => ({
          ...r,
          status: r.status === "MAINTENANCE" ? "MAINTENANCE" : "AVAILABLE",
        })) as Room[],
      );

      setBookings(
        latestBookings
          .filter((b) => b.status === "APPROVED" || b.status === "PENDING")
          .map((b) => ({
            ...b,
            status: b.status === "APPROVED" ? "APPROVED" : "PENDING",
            room: {
              ...b.room,
              status:
                b.room.status === "MAINTENANCE" ? "MAINTENANCE" : "AVAILABLE",
            },
          })) as Booking[],
      );

=======
      setRooms(latestRooms);
      setBookings(
        latestBookings.filter(
          (b) => b.status === "APPROVED" || b.status === "PENDING",
        ),
      );
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
      setNowMs(Date.now());
    } catch {
      // คงข้อมูลเดิมไว้หากเชื่อมต่อไม่สำเร็จชั่วคราว
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const initTimer = setTimeout(() => setNowMs(Date.now()), 0);
    const pollTimer = setInterval(syncLatestData, 30000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(pollTimer);
    };
  }, [syncLatestData]);

  const todayStr = useMemo(
    () => (nowMs !== null ? toDateStr(new Date(nowMs)) : ""),
    [nowMs],
  );

  const lastUpdatedText = useMemo(() => {
    if (nowMs === null) return "";
    return new Date(nowMs).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }, [nowMs]);

  const roomLiveStatusMap = useMemo(() => {
    const map: Record<string, { inUse: boolean; currentMeeting?: Booking }> =
      {};
    rooms.forEach((room) => {
      if (nowMs === null) {
        map[room.id] = { inUse: false };
        return;
      }
      const ongoing = bookings.find(
        (b) =>
          b.roomId === room.id &&
          b.status === "APPROVED" &&
          new Date(b.startTime).getTime() <= nowMs &&
          new Date(b.endTime).getTime() >= nowMs,
      );
      map[room.id] = { inUse: Boolean(ongoing), currentMeeting: ongoing };
    });
    return map;
  }, [rooms, bookings, nowMs]);

  const bookingsByDate = useMemo(() => {
    const map: Record<string, Booking[]> = {};
    bookings.forEach((b) => {
      const dateKey = toDateStr(new Date(b.startTime));
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(b);
    });
    return map;
  }, [bookings]);

  const approvedCount = useMemo(
    () => bookings.filter((b) => b.status === "APPROVED").length,
    [bookings],
  );
  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === "PENDING").length,
    [bookings],
  );
  const todayCount = todayStr ? bookingsByDate[todayStr]?.length || 0 : 0;

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const bDate = toDateStr(new Date(b.startTime));
      if (selectedDate && bDate !== selectedDate) return false;
      if (selectedRoom !== "ALL" && b.roomId !== selectedRoom) return false;
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchBy = b.bookedBy.toLowerCase().includes(q);
        const matchDept = (b.department || "").toLowerCase().includes(q);
        const matchRoom = b.room.name.toLowerCase().includes(q);
        if (!matchTitle && !matchBy && !matchDept && !matchRoom) return false;
      }
      return true;
    });
  }, [bookings, selectedDate, selectedRoom, statusFilter, searchQuery]);

  const hasActiveFilters =
    Boolean(selectedDate) ||
    selectedRoom !== "ALL" ||
    statusFilter !== "ALL" ||
    Boolean(searchQuery);

  const handleGoToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(toDateStr(now));
  };

  const handleResetFilters = () => {
    setSelectedDate("");
    setSelectedRoom("ALL");
    setStatusFilter("ALL");
    setSearchQuery("");
  };

<<<<<<< HEAD
  const activeRoomIndex = useMemo(() => {
    if (!activeBooking) return 0;
    const idx = rooms.findIndex((r) => r.id === activeBooking.roomId);
    return idx >= 0 ? idx : 0;
  }, [activeBooking, rooms]);

=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  return (
    <div className="space-y-8">
      <BookingHeroStats
        totalRooms={rooms.length}
        todayCount={todayCount}
        approvedCount={approvedCount}
        pendingCount={pendingCount}
        lastUpdatedText={lastUpdatedText}
        isSyncing={isSyncing}
        onSync={syncLatestData}
      />

      <RoomStatusGrid
        rooms={rooms}
        selectedRoom={selectedRoom}
        onSelectRoom={setSelectedRoom}
        liveStatusMap={roomLiveStatusMap}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <BookingCalendar
          currentMonth={currentMonth}
          selectedDate={selectedDate}
          todayStr={todayStr}
          bookingsByDate={bookingsByDate}
          onChangeMonth={setCurrentMonth}
          onSelectDate={setSelectedDate}
          onGoToday={handleGoToday}
        />

        <BookingScheduleList
          bookings={filteredBookings}
          selectedDate={selectedDate}
          statusFilter={statusFilter}
          searchQuery={searchQuery}
          hasActiveFilters={hasActiveFilters}
          onSearchChange={setSearchQuery}
          onStatusFilterChange={setStatusFilter}
          onResetFilters={handleResetFilters}
          onSelectBooking={setActiveBooking}
        />
      </div>

      <BookingDetailModal
<<<<<<< HEAD
        booking={
          activeBooking
            ? {
                ...activeBooking,
                description: activeBooking.description ?? null,
                department: activeBooking.department ?? null,
                internalPhone:
                  (
                    activeBooking as Booking & {
                      internalPhone?: string | null;
                    }
                  ).internalPhone ?? null,
                userPhone:
                  (activeBooking as Booking & { userPhone?: string | null })
                    .userPhone ?? null,
                room: {
                  ...activeBooking.room,
                  images:
                    (activeBooking.room as Room & { images?: string[] })
                      .images ?? [],
                },
                equipments: (activeBooking.equipments ?? []).map((eq) => ({
                  ...eq,
                  quantity:
                    (
                      eq as {
                        equipment: { id: string; name: string };
                        quantity?: number;
                      }
                    ).quantity ?? 1,
                })),
              }
            : null
        }
        roomIndex={activeRoomIndex}
=======
        booking={activeBooking}
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
        onClose={() => setActiveBooking(null)}
      />
    </div>
  );
}

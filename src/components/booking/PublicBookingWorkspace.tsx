"use client";

import { useState, useMemo } from "react";
import {
  CalendarClock,
  DoorOpen,
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  Ban,
  CalendarX2,
} from "lucide-react";
import { apiClient } from "@/lib/axios";
import { notify } from "@/lib/toast";
import BookingHeroHeader from "./BookingHeroHeader";
import DateTimeSlotSelector from "./DateTimeSlotSelector";
import AvailableRoomSelector from "./AvailableRoomSelector";
import BookingDetailsForm from "./BookingDetailsForm";
import BookingSuccessModal from "./BookingSuccessModal";
import {
  type BookingRoomItem,
  type ExistingBookingSlot,
  type DepartmentSelectItem,
  type EquipmentSelectItem,
  type TimeSlotInput,
  buildScheduleIntervals,
  addMinutesToTimeStr,
} from "./types";

export interface PublicBookingWorkspaceProps {
  rooms: BookingRoomItem[];
  initialBookings: ExistingBookingSlot[];
  departments: DepartmentSelectItem[];
  equipments: EquipmentSelectItem[];
  defaultBookedBy: string;
  defaultDepartment: string;
  defaultInternalPhone?: string;
  defaultMobilePhone?: string;
  currentUserId: string | null;
  isAdmin: boolean;
}

function getTodayLocalDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function PublicBookingWorkspace({
  rooms,
  initialBookings,
  departments,
  equipments,
  defaultBookedBy,
  defaultDepartment,
  defaultInternalPhone = "",
  defaultMobilePhone = "",
  currentUserId,
  isAdmin,
}: PublicBookingWorkspaceProps) {
  const [activeView, setActiveView] = useState<"FORM" | "HISTORY">("FORM");
  const [allBookings, setAllBookings] =
    useState<ExistingBookingSlot[]>(initialBookings);

  const todayStr = useMemo(() => getTodayLocalDate(), []);

  // Step 1: ช่วงวันที่ & รายการช่วงเวลา (ตั้งค่าเริ่มต้น 08:30 -> +30 นาที = 09:00)
  const [startDate, setStartDate] = useState<string>(todayStr);
  const [endDate, setEndDate] = useState<string>(todayStr);
  const [timeSlots, setTimeSlots] = useState<TimeSlotInput[]>([
    { id: "slot-default-1", startTime: "08:30", endTime: "09:00" },
  ]);

  // Snapshot ช่วงวันที่และเวลาที่กดค้นหาล่าสุด (ต้องกดปุ่มค้นหาก่อนจึงโชว์ห้องประชุมที่ว่าง)
  const [searchedQuery, setSearchedQuery] = useState<{
    startDate: string;
    endDate: string;
    timeSlots: TimeSlotInput[];
  } | null>(null);

  // Step 2: ห้องประชุมที่เลือก
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");

  // Step 3: รายละเอียดการประชุม
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [bookedBy, setBookedBy] = useState(defaultBookedBy);
  const [department, setDepartment] = useState(defaultDepartment);
  const [internalPhone, setInternalPhone] = useState(defaultInternalPhone);
  const [mobilePhone, setMobilePhone] = useState(defaultMobilePhone);
  const [attendees, setAttendees] = useState<number>(10);
  const [selectedEquipments, setSelectedEquipments] = useState<
    Record<string, number>
  >({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState<ExistingBookingSlot[]>([]);
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  // ตรวจสอบความถูกต้องของช่วงวันที่และเวลา
  const validationError = useMemo(() => {
    if (!startDate || !endDate)
      return "กรุณาระบุวันที่เริ่มต้นและวันที่สิ้นสุด";
    if (endDate < startDate) {
      return "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น";
    }
    for (let i = 0; i < timeSlots.length; i++) {
      const s = timeSlots[i];
      if (!s.startTime || !s.endTime) {
        return `กรุณาระบุเวลาเริ่มต้นและสิ้นสุดในช่วงที่ ${i + 1}`;
      }
      if (s.endTime <= s.startTime) {
        return `เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น (ช่วงที่ ${i + 1})`;
      }
    }
    const sorted = [...timeSlots].sort((a, b) =>
      a.startTime.localeCompare(b.startTime),
    );
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].startTime < sorted[i - 1].endTime) {
        return "ช่วงเวลาที่เลือกซ้อนทับกันเอง กรุณาปรับช่วงเวลาไม่ให้ชนกัน";
      }
    }
    return "";
  }, [startDate, endDate, timeSlots]);

  // ตรวจสอบว่าผู้ใช้แก้ไขวัน/เวลาหลังจากกดค้นหาไปแล้วหรือไม่
  const isDirtySinceSearch = useMemo(() => {
    if (!searchedQuery) return false;
    if (
      searchedQuery.startDate !== startDate ||
      searchedQuery.endDate !== endDate
    ) {
      return true;
    }
    if (searchedQuery.timeSlots.length !== timeSlots.length) return true;
    return searchedQuery.timeSlots.some(
      (s, i) =>
        s.startTime !== timeSlots[i]?.startTime ||
        s.endTime !== timeSlots[i]?.endTime,
    );
  }, [searchedQuery, startDate, endDate, timeSlots]);

  // คำนวณช่วงเวลาจากค่าที่กดค้นหาล่าสุด
  const searchedIntervals = useMemo(() => {
    if (!searchedQuery) return [];
    return buildScheduleIntervals(
      searchedQuery.startDate,
      searchedQuery.endDate,
      searchedQuery.timeSlots,
    );
  }, [searchedQuery]);

  // คัดกรองเฉพาะห้องประชุมที่ "ว่าง 100%" ตามรอบเวลาที่กดค้นหา
  const { availableRooms, busyRoomsCount, totalActiveRoomsCount } =
    useMemo(() => {
      const activeRooms = rooms.filter((r) => r.status === "AVAILABLE");
      if (!searchedQuery || searchedIntervals.length === 0) {
        return {
          availableRooms: [],
          busyRoomsCount: 0,
          totalActiveRoomsCount: activeRooms.length,
        };
      }

      const busyIds = new Set<string>();
      for (const b of allBookings) {
        if (b.status !== "PENDING" && b.status !== "APPROVED") continue;
        const bStart = new Date(b.startTime).getTime();
        const bEnd = new Date(b.endTime).getTime();

        for (const iv of searchedIntervals) {
          if (bStart < iv.end.getTime() && bEnd > iv.start.getTime()) {
            busyIds.add(b.roomId);
            break;
          }
        }
      }

      const freeRooms = activeRooms.filter((r) => !busyIds.has(r.id));
      return {
        availableRooms: freeRooms,
        busyRoomsCount: activeRooms.length - freeRooms.length,
        totalActiveRoomsCount: activeRooms.length,
      };
    }, [rooms, allBookings, searchedQuery, searchedIntervals]);

  // กดปุ่มค้นหาห้องประชุมที่ว่าง
  const handleSearchRooms = () => {
    if (validationError) {
      notify.error({
        title: "ช่วงวันที่หรือเวลาไม่ถูกต้อง",
        description: validationError,
      });
      return;
    }

    const snapshot = {
      startDate,
      endDate,
      timeSlots: timeSlots.map((s) => ({ ...s })),
    };
    setSearchedQuery(snapshot);

    // ตรวจสอบว่าห้องที่เคยเลือกไว้ยังว่างในรอบค้นหาใหม่หรือไม่
    const intervals = buildScheduleIntervals(
      snapshot.startDate,
      snapshot.endDate,
      snapshot.timeSlots,
    );
    const activeRooms = rooms.filter((r) => r.status === "AVAILABLE");
    const busyIds = new Set<string>();
    for (const b of allBookings) {
      if (b.status !== "PENDING" && b.status !== "APPROVED") continue;
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();
      for (const iv of intervals) {
        if (bStart < iv.end.getTime() && bEnd > iv.start.getTime()) {
          busyIds.add(b.roomId);
          break;
        }
      }
    }
    const freeCount = activeRooms.filter((r) => !busyIds.has(r.id)).length;
    if (selectedRoomId && busyIds.has(selectedRoomId)) {
      setSelectedRoomId("");
    }

    notify.info({
      title: `พบห้องประชุมว่าง ${freeCount} ห้อง`,
      description: "เลือกห้องประชุมที่ต้องการจากรายการด้านล่าง",
      toastId: "search-available-rooms",
    });
  };

  const effectiveRoomId = useMemo(() => {
    if (!selectedRoomId) return "";
    return availableRooms.some((r) => r.id === selectedRoomId)
      ? selectedRoomId
      : "";
  }, [selectedRoomId, availableRooms]);

  const selectedRoom = useMemo(
    () => availableRooms.find((r) => r.id === effectiveRoomId) || null,
    [availableRooms, effectiveRoomId],
  );

  // ประวัติการจองของผู้ใช้ปัจจุบัน
  const myBookings = useMemo(() => {
    return allBookings.filter((b) => {
      if (currentUserId && b.userId === currentUserId) return true;
      if (
        defaultBookedBy &&
        b.bookedBy.trim().toLowerCase() === defaultBookedBy.trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    });
  }, [allBookings, currentUserId, defaultBookedBy]);

  // จัดการช่วงเวลา (เลือก startTime -> ตั้ง endTime เป็น +30 นาที อัตโนมัติ)
  const handleAddSlot = () => {
    const last = timeSlots[timeSlots.length - 1];
    const nextStart = last ? addMinutesToTimeStr(last.endTime, 30) : "13:00";
    const nextEnd = addMinutesToTimeStr(nextStart, 30);
    setTimeSlots((prev) => [
      ...prev,
      { id: `slot-${Date.now()}`, startTime: nextStart, endTime: nextEnd },
    ]);
  };

  const handleUpdateSlot = (
    id: string,
    field: "startTime" | "endTime",
    value: string,
  ) => {
    setTimeSlots((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        if (field === "startTime") {
          return {
            ...s,
            startTime: value,
            endTime: addMinutesToTimeStr(value, 30),
          };
        }
        return { ...s, endTime: value };
      }),
    );
  };

  const handleRemoveSlot = (id: string) => {
    setTimeSlots((prev) =>
      prev.length > 1 ? prev.filter((s) => s.id !== id) : prev,
    );
  };

  const handleApplyPreset = (
    preset: "MORNING" | "AFTERNOON" | "SPLIT_BOTH" | "FULL_DAY",
  ) => {
    if (preset === "MORNING") {
      setTimeSlots([{ id: "slot-m", startTime: "08:30", endTime: "12:00" }]);
    } else if (preset === "AFTERNOON") {
      setTimeSlots([{ id: "slot-a", startTime: "13:00", endTime: "16:30" }]);
    } else if (preset === "SPLIT_BOTH") {
      setTimeSlots([
        { id: "slot-m", startTime: "08:30", endTime: "12:00" },
        { id: "slot-a", startTime: "13:00", endTime: "16:30" },
      ]);
    } else {
      setTimeSlots([{ id: "slot-full", startTime: "08:30", endTime: "16:30" }]);
    }
  };

  // เมื่อเลือกแผนกจาก SearchableSelect ให้เติมเบอร์โทรภายในของแผนกนั้นให้อัตโนมัติ (ถ้ามี)
  const handleDepartmentChange = (depName: string) => {
    setDepartment(depName);
    const matched = departments.find((d) => d.dep_name === depName);
    if (matched?.dep_phone) {
      setInternalPhone(matched.dep_phone);
    }
  };

  const handleToggleEquipment = (equipmentId: string, maxQty: number) => {
    if (maxQty <= 0) return;
    setSelectedEquipments((prev) => {
      const next = { ...prev };
      if (next[equipmentId]) delete next[equipmentId];
      else next[equipmentId] = 1;
      return next;
    });
  };

  const handleChangeEquipmentQty = (
    equipmentId: string,
    qty: number,
    maxQty: number,
  ) => {
    setSelectedEquipments((prev) => ({
      ...prev,
      [equipmentId]: Math.min(Math.max(1, qty), maxQty),
    }));
  };

  // ส่งคำขอจองผ่าน Axios (apiClient)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !searchedQuery ||
      isDirtySinceSearch ||
      searchedIntervals.length === 0 ||
      !effectiveRoomId
    ) {
      notify.error({
        title: "กรุณากดค้นหาและเลือกห้องประชุมที่ว่างก่อน",
        description: "ตรวจสอบช่วงวันที่-เวลา และคลิกเลือกห้องว่างด้านซ้าย",
      });
      return;
    }
    if (!internalPhone.trim()) {
      notify.error({
        title: "กรุณาระบุเบอร์โทรภายใน",
        description:
          "กรุณากรอกเบอร์โทรภายใน (หน่วยงาน) เพื่อให้เจ้าหน้าที่ติดต่อประสานงานได้",
      });
      return;
    }

    try {
      setIsSubmitting(true);

      const equipmentList = Object.entries(selectedEquipments)
        .filter(([, qty]) => qty > 0)
        .map(([equipmentId, quantity]) => ({ equipmentId, quantity }));

      const { data } = await apiClient.post("/bookings", {
        title: title.trim(),
        description: description.trim() || null,
        roomId: effectiveRoomId,
        slots: searchedIntervals.map((iv) => ({
          startTime: iv.start.toISOString(),
          endTime: iv.end.toISOString(),
        })),
        attendees,
        bookedBy: bookedBy.trim(),
        department: department.trim() || null,
        internalPhone: internalPhone.trim() || null,
        mobilePhone: mobilePhone.trim() || null,
        equipments: equipmentList,
      });

      const createdList: ExistingBookingSlot[] = Array.isArray(data?.items)
        ? data.items
        : [data];

      setAllBookings((prev) => [...createdList, ...prev]);
      setCreatedResult(createdList);

      notify.created({
        title: isAdmin
          ? "จองห้องประชุมสำเร็จ (อนุมัติทันที)"
          : "ส่งคำขอจองห้องประชุมสำเร็จ",
        description: `บันทึกการจองห้อง "${selectedRoom?.name}" จำนวน ${createdList.length} ช่วงเวลาเรียบร้อยแล้ว`,
      });

      setTitle("");
      setDescription("");
      setSelectedRoomId("");
      setSelectedEquipments({});
    } catch (err) {
      notify.error({
        title: "จองห้องประชุมไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการส่งคำขอจอง",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelBooking = async (booking: ExistingBookingSlot) => {
    try {
      setCancelingId(booking.id);
      await apiClient.patch(`/bookings/${booking.id}`, {
        status: "CANCELLED",
      });

      setAllBookings((prev) =>
        prev.map((b) =>
          b.id === booking.id ? { ...b, status: "CANCELLED" } : b,
        ),
      );

      notify.deleted({
        title: "ยกเลิกการจองเรียบร้อยแล้ว",
        description: `ยกเลิกรายการ "${booking.title}" แล้ว`,
      });
    } catch (err) {
      notify.error({
        title: "ยกเลิกไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "ไม่สามารถยกเลิกการจองได้",
      });
    } finally {
      setCancelingId(null);
    }
  };

  const hasSearched = Boolean(searchedQuery);
  const canSubmit =
    hasSearched &&
    !isDirtySinceSearch &&
    !validationError &&
    searchedIntervals.length > 0 &&
    Boolean(effectiveRoomId) &&
    title.trim().length >= 2 &&
    bookedBy.trim().length >= 2 &&
    internalPhone.trim().length >= 1;

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <BookingHeroHeader
        activeView={activeView}
        myBookingsCount={myBookings.length}
        availableCount={
          hasSearched ? availableRooms.length : totalActiveRoomsCount
        }
        totalActiveRoomsCount={totalActiveRoomsCount}
        isAdmin={isAdmin}
        onViewChange={setActiveView}
      />

      {activeView === "FORM" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* คอลัมน์ซ้าย (7 ส่วน): Step 1 เลือกวัน-เวลา + ปุ่มค้นหา -> Step 2 ห้องว่างพร้อมรูปภาพ */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <DateTimeSlotSelector
              startDate={startDate}
              endDate={endDate}
              timeSlots={timeSlots}
              minDate={todayStr}
              validationError={validationError}
              hasSearched={hasSearched}
              isDirtySinceSearch={isDirtySinceSearch}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              onAddSlot={handleAddSlot}
              onUpdateSlot={handleUpdateSlot}
              onRemoveSlot={handleRemoveSlot}
              onApplyPreset={handleApplyPreset}
              onSearchRooms={handleSearchRooms}
            />

            <AvailableRoomSelector
              availableRooms={availableRooms}
              busyRoomsCount={busyRoomsCount}
              selectedRoomId={effectiveRoomId}
              hasSearched={hasSearched}
              isDirtySinceSearch={isDirtySinceSearch}
              onSelectRoom={setSelectedRoomId}
              onTriggerSearch={handleSearchRooms}
            />
          </div>

          {/* คอลัมน์ขวา (5 ส่วน - Sticky): Step 3 รายละเอียดการประชุม + เบอร์โทรภายใน/ส่วนตัว */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 min-w-0">
            <BookingDetailsForm
              title={title}
              description={description}
              bookedBy={bookedBy}
              department={department}
              internalPhone={internalPhone}
              mobilePhone={mobilePhone}
              attendees={attendees}
              selectedEquipments={selectedEquipments}
              selectedRoom={selectedRoom}
              startDate={searchedQuery?.startDate || startDate}
              endDate={searchedQuery?.endDate || endDate}
              timeSlots={searchedQuery?.timeSlots || timeSlots}
              departments={departments}
              equipments={equipments}
              isAdmin={isAdmin}
              isSubmitting={isSubmitting}
              canSubmit={canSubmit}
              onTitleChange={setTitle}
              onDescriptionChange={setDescription}
              onBookedByChange={setBookedBy}
              onDepartmentChange={handleDepartmentChange}
              onInternalPhoneChange={setInternalPhone}
              onMobilePhoneChange={setMobilePhone}
              onAttendeesChange={setAttendees}
              onToggleEquipment={handleToggleEquipment}
              onChangeEquipmentQty={handleChangeEquipmentQty}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      ) : (
        /* รายการจองของฉัน */
        <div className="space-y-3">
          {myBookings.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-3xl bg-white/90 dark:bg-slate-900/80 border border-dashed border-slate-200 dark:border-white/15">
              <CalendarX2 className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-base font-bold text-slate-700 dark:text-slate-200">
                คุณยังไม่มีประวัติการจองห้องประชุม
              </p>
              <button
                type="button"
                onClick={() => setActiveView("FORM")}
                className="mt-4 px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-cyan-600 shadow-md cursor-pointer"
              >
                ไปหน้าจองห้องประชุม
              </button>
            </div>
          ) : (
            myBookings.map((item) => {
              const s = new Date(item.startTime);
              const e = new Date(item.endTime);
              const canCancel =
                item.status === "PENDING" || item.status === "APPROVED";

              const statusCfg = {
                APPROVED: {
                  label: "อนุมัติแล้ว",
                  cls: "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-500/30",
                  Icon: CheckCircle2,
                },
                PENDING: {
                  label: "รอพิจารณาอนุมัติ",
                  cls: "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-200 dark:ring-amber-500/30",
                  Icon: Clock,
                },
                REJECTED: {
                  label: "ไม่อนุมัติ",
                  cls: "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-200 dark:ring-rose-500/30",
                  Icon: XCircle,
                },
                CANCELLED: {
                  label: "ยกเลิกแล้ว",
                  cls: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 ring-1 ring-slate-200 dark:ring-white/10",
                  Icon: Ban,
                },
              }[item.status];

              const StatusIcon = statusCfg.Icon;

              return (
                <div
                  key={item.id}
                  className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600">
                        <DoorOpen className="w-3.5 h-3.5" />
                        <span>{item.room.name}</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${statusCfg.cls}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        <span>{statusCfg.label}</span>
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 dark:text-cyan-300">
                        <CalendarClock className="w-3.5 h-3.5" />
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
                      </span>

                      {item.department && (
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Building2 className="w-3.5 h-3.5" />
                          <span>{item.department}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancelingId === item.id}
                      onClick={() => handleCancelBooking(item)}
                      className="self-start md:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 ring-1 ring-rose-200 dark:ring-rose-500/30 transition cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>
                        {cancelingId === item.id
                          ? "กำลังยกเลิก..."
                          : "ยกเลิกการจอง"}
                      </span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Modal สรุปผลการจองสำเร็จ */}
      <BookingSuccessModal
        createdBookings={createdResult}
        isAdmin={isAdmin}
        onBookAnother={() => setCreatedResult([])}
      />
    </div>
  );
}

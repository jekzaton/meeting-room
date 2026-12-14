"use client";

import { useState } from "react";
import Image from "next/image";
import {
  X,
  CalendarClock,
  DoorOpen,
  User,
  Building2,
  Phone,
  Users,
  MonitorSpeaker,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Images,
} from "lucide-react";
import {
  type CalendarBookingItem,
  type BookingStatusType,
  resolveRoomGradient,
} from "@/components/admin/dashboard/types";
import RoomImageLightboxModal from "@/components/booking/RoomImageLightboxModal";

<<<<<<< HEAD
export type PublicBookingDetailItem = Omit<
  CalendarBookingItem,
  "description" | "department" | "internalPhone" | "userPhone"
> & {
  description?: string | null;
  department?: string | null;
  internalPhone?: string | null;
  userPhone?: string | null;
};

interface BookingDetailModalProps {
  booking: PublicBookingDetailItem | null;
  roomIndex?: number;
=======
interface BookingDetailModalProps {
  booking: CalendarBookingItem | null;
  roomIndex: number;
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  isUpdatingStatus?: boolean;
  onClose: () => void;
  onUpdateStatus?: (id: string, status: BookingStatusType) => Promise<void>;
}

function formatThaiDateTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  const dateFmt: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  };
  const timeFmt: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
  };

  if (sameDay) {
    return `${start.toLocaleDateString("th-TH", dateFmt)} • เวลา ${start.toLocaleTimeString("th-TH", timeFmt)} – ${end.toLocaleTimeString("th-TH", timeFmt)} น.`;
  }

  return `${start.toLocaleDateString("th-TH", dateFmt)} (${start.toLocaleTimeString("th-TH", timeFmt)}) ถึง ${end.toLocaleDateString("th-TH", dateFmt)} (${end.toLocaleTimeString("th-TH", timeFmt)})`;
}

export default function BookingDetailModal({
  booking,
<<<<<<< HEAD
  roomIndex = 0,
=======
  roomIndex,
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  isUpdatingStatus = false,
  onClose,
  onUpdateStatus,
}: BookingDetailModalProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  const [photoState, setPhotoState] = useState<{
    bookingId: string;
    index: number;
  }>({ bookingId: "", index: 0 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!booking) return null;

  const headerGradient = resolveRoomGradient(booking.room, roomIndex);

  const resolveImageSrc = (rawUrl: string) => {
    if (!rawUrl) return "";
    if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
      return rawUrl;
    }
    if (rawUrl.startsWith(basePath)) return rawUrl;
    return `${basePath}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
  };

  const roomImages = (booking.room.images || [])
    .map(resolveImageSrc)
    .filter(Boolean);

  const currentRawIndex =
    photoState.bookingId === booking.id ? photoState.index : 0;
  const safePhotoIdx =
    roomImages.length > 0
      ? ((currentRawIndex % roomImages.length) + roomImages.length) %
        roomImages.length
      : 0;

  const setActivePhotoIndex = (
    updater: number | ((prev: number) => number),
  ) => {
    const nextIdx =
      typeof updater === "function" ? updater(safePhotoIdx) : updater;
    setPhotoState({ bookingId: booking.id, index: nextIdx });
  };

  const statusBadge = {
    APPROVED: {
      label: "อนุมัติแล้ว",
      className:
        "bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-300/40",
      icon: CheckCircle2,
    },
    PENDING: {
      label: "รอพิจารณาอนุมัติ",
      className: "bg-amber-400/25 text-amber-100 ring-1 ring-amber-300/50",
      icon: Clock,
    },
    REJECTED: {
      label: "ไม่อนุมัติ",
      className: "bg-rose-500/25 text-rose-100 ring-1 ring-rose-300/40",
      icon: XCircle,
    },
    CANCELLED: {
      label: "ยกเลิกการจอง",
      className: "bg-slate-500/30 text-slate-200 ring-1 ring-white/25",
      icon: XCircle,
    },
  }[booking.status];

  const StatusIcon = statusBadge.icon;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <div
          className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden my-8"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Colored Room Header Banner */}
          <div
            className={`p-5 sm:p-6 bg-gradient-to-r ${headerGradient} text-white relative overflow-hidden`}
          >
            <div className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/15 blur-2xl" />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-black/25 backdrop-blur-md ring-1 ring-white/20">
                    <DoorOpen className="w-3.5 h-3.5" />
                    <span>
                      {booking.room.code} • {booking.room.name}
                    </span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold ${statusBadge.className}`}
                  >
                    <StatusIcon className="w-3.5 h-3.5" />
                    <span>{statusBadge.label}</span>
                  </span>
                </div>

                {/* เรื่องที่ประชุม */}
                <h2 className="text-lg sm:text-xl font-bold leading-snug tracking-tight">
                  {booking.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Detail Body */}
          <div className="p-5 sm:p-6 max-h-[80vh] overflow-y-auto space-y-4">
            {/* 1. วัน-เวลา & สถานที่ */}
            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/70 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-2.5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                  <CalendarClock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">
                    วันและเวลาประชุม
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {formatThaiDateTimeRange(
                      booking.startTime,
                      booking.endTime,
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200/60 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  {booking.room.location}
                </span>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Users className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                  ผู้เข้าร่วม {booking.attendees} คน
                </span>
              </div>
            </div>

            {/* 2. ข้อมูลผู้จอง / เบอร์โทรภายใน / แผนก */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/60 ring-1 ring-slate-200/80 dark:ring-white/10 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-400">
                    ผู้ขอใช้ห้อง / คนจอง
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                    {booking.bookedBy}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/60 ring-1 ring-slate-200/80 dark:ring-white/10 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-500/15 text-teal-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-400">
                    เบอร์โทรภายใน / ติดต่อ
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-teal-700 dark:text-cyan-300 mt-0.5 tabular-nums">
                    {booking.internalPhone || booking.userPhone || "-"}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-2 p-3.5 rounded-2xl bg-white dark:bg-slate-800/60 ring-1 ring-slate-200/80 dark:ring-white/10 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-400">
                    แผนก / กลุ่มงานที่จอง
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {booking.department || "ไม่ระบุแผนก"}
                  </p>
                </div>
              </div>
            </div>

            {/* 3. รายละเอียดเพิ่มเติม */}
            {booking.description && (
              <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 ring-1 ring-slate-200/70 dark:ring-white/10 flex items-start gap-3">
                <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-400">
                    รายละเอียดเพิ่มเติม
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {booking.description}
                  </p>
                </div>
              </div>
            )}

            {/* 4. อุปกรณ์โสตฯ */}
            {booking.equipments.length > 0 && (
              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <MonitorSpeaker className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                  <span>อุปกรณ์โสตทัศนูปกรณ์ที่ขอใช้งาน</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {booking.equipments.map((eq) => (
                    <span
                      key={eq.equipment.id}
                      className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30"
                    >
                      {eq.equipment.name} × {eq.quantity}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 5. ส่วนแสดงรูปภาพห้องประชุม (วางด้านล่างสุดอย่างเป็นสัดส่วน) */}
            {roomImages.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <Images className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
                    <span>
                      ภาพบรรยากาศห้องประชุม ({safePhotoIdx + 1}/
                      {roomImages.length})
                    </span>
                  </span>
                  <span className="text-[11px] text-slate-400">
                    ความจุสูงสุด {booking.room.capacity} ที่นั่ง
                  </span>
                </div>

                <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-2.5 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-2.5">
                  <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-900 group">
                    <Image
                      src={roomImages[safePhotoIdx]}
                      alt={`${booking.room.name} - รูปที่ ${safePhotoIdx + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 640px"
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105 dark:brightness-95"
                    />

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

                    {/* มุมขวาบน: ปุ่มขยายรูปเต็มจอ */}
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      title="ดูรูปห้องประชุมขนาดใหญ่"
                      aria-label="ดูรูปห้องประชุมขนาดใหญ่"
                      className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-black/55 hover:bg-black/80 text-white backdrop-blur-md ring-1 ring-white/20 transition cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">ขยายรูป</span>
                    </button>

                    {/* ปุ่มเลื่อนซ้าย-ขวา */}
                    {roomImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActivePhotoIndex((prev) => prev - 1)
                          }
                          aria-label="รูปก่อนหน้า"
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-xs transition cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setActivePhotoIndex((prev) => prev + 1)
                          }
                          aria-label="รูปถัดไป"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-xs transition cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {/* แถบข้อมูลสถานที่ & ความจุด้านล่างภาพ */}
                    <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2 text-[11px] text-white/95 font-medium">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span className="truncate">
                          {booking.room.location}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/15 backdrop-blur-xs shrink-0">
                        <Users className="w-3 h-3 text-cyan-300" />
                        <span>{booking.room.capacity} ที่นั่ง</span>
                      </span>
                    </div>
                  </div>

                  {/* แถบภาพย่อ Thumbnail Strip */}
                  {roomImages.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                      {roomImages.map((src, idx) => (
                        <button
                          type="button"
                          key={src + idx}
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`relative w-16 h-11 rounded-lg overflow-hidden shrink-0 transition cursor-pointer ${
                            idx === safePhotoIdx
                              ? "ring-2 ring-indigo-600 dark:ring-cyan-400 opacity-100 scale-[1.02]"
                              : "opacity-60 hover:opacity-95"
                          }`}
                        >
                          <Image
                            src={src}
                            alt={`ภาพย่อ ${idx + 1}`}
                            fill
                            sizes="64px"
                            unoptimized
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Footer Actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-end gap-2.5">
              {booking.status === "PENDING" && onUpdateStatus && (
                <>
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() => onUpdateStatus(booking.id, "REJECTED")}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-rose-700 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 ring-1 ring-rose-200 dark:ring-rose-500/30 transition cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>ไม่อนุมัติ</span>
                  </button>

                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() => onUpdateStatus(booking.id, "APPROVED")}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 shadow-lg shadow-emerald-600/25 transition cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isUpdatingStatus ? "กำลังดำเนินการ..." : "อนุมัติการจอง"}
                    </span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox ดูรูปห้องประชุมขยายเต็มตา */}
      {lightboxOpen && roomImages.length > 0 && (
        <RoomImageLightboxModal
          roomName={booking.room.name}
          images={roomImages}
          activeIndex={safePhotoIdx}
          onClose={() => setLightboxOpen(false)}
          onChangeIndex={(nextIdx) => setActivePhotoIndex(nextIdx)}
        />
      )}
    </>
  );
}

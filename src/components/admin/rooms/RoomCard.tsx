"use client";

import {
  Users,
  MapPin,
  CheckCircle2,
  Wrench,
  Pencil,
  Trash2,
  CalendarCheck2,
  Power,
  Images,
  DoorOpen,
} from "lucide-react";
import type { RoomRecord, RoomStatusType } from "./types";

interface RoomCardProps {
  room: RoomRecord;
  isProcessing: boolean;
  onToggleStatus: (room: RoomRecord, nextStatus: RoomStatusType) => void;
  onEdit: (room: RoomRecord) => void;
  onDelete: (room: RoomRecord) => void;
  onPreviewGallery: (room: RoomRecord, startIndex?: number) => void;
}

export default function RoomCard({
  room,
  isProcessing,
  onToggleStatus,
  onEdit,
  onDelete,
  onPreviewGallery,
}: RoomCardProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  const isAvailable = room.status === "AVAILABLE";
  const bookingCount = room._count?.bookings ?? 0;
  const hasImages = room.images.length > 0;
  const coverImage = hasImages ? `${basePath}${room.images[0]}` : null;

  return (
    <div className="group rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-indigo-300 dark:hover:ring-indigo-500/40 shadow-[0_10px_32px_-12px_rgba(15,23,42,0.08)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden relative">
      {/* Top Color Theme Ribbon */}
      <div
        className={`h-1.5 w-full bg-gradient-to-r ${
          room.colorTheme || "from-indigo-600 via-violet-600 to-cyan-600"
        }`}
      />

      {/* Cover Image Hero Zone */}
      <div className="relative h-44 w-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
        {coverImage ? (
          <button
            type="button"
            onClick={() => onPreviewGallery(room, 0)}
            className="w-full h-full block cursor-pointer group/img focus:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImage}
              alt={room.name}
              className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />
          </button>
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${
              room.colorTheme || "from-indigo-600 via-violet-600 to-cyan-600"
            } opacity-90 flex flex-col items-center justify-center text-white/90`}
          >
            <DoorOpen className="w-10 h-10 mb-1.5 opacity-85" />
            <span className="text-[11px] font-medium tracking-wide">
              ยังไม่มีรูปภาพห้องประชุม
            </span>
          </div>
        )}

        {/* Top-Left Room Code Badge */}
        <span className="absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-950/75 backdrop-blur-md text-white ring-1 ring-white/20">
          {room.code}
        </span>

        {/* Top-Right Status Pill */}
        <div className="absolute top-3 right-3">
          {isAvailable ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/90 backdrop-blur-md text-white shadow-xs">
              <CheckCircle2 className="w-3 h-3" /> พร้อมใช้งาน
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/90 backdrop-blur-md text-white shadow-xs">
              <Wrench className="w-3 h-3" /> ปิดปรับปรุง
            </span>
          )}
        </div>

        {/* Bottom Photo Count & Mini Thumbnails */}
        {hasImages && (
          <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {room.images.slice(0, 4).map((imgUrl, idx) => (
                <button
                  type="button"
                  key={imgUrl}
                  onClick={() => onPreviewGallery(room, idx)}
                  className="w-8 h-8 rounded-lg overflow-hidden ring-1 ring-white/60 hover:scale-110 transition cursor-pointer shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${basePath}${imgUrl}`}
                    alt={`${room.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onPreviewGallery(room, 0)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-xl bg-black/65 hover:bg-black/80 backdrop-blur-md text-white ring-1 ring-white/20 transition cursor-pointer"
            >
              <Images className="w-3 h-3 text-cyan-300" />
              <span>{room.images.length} รูป</span>
            </button>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-cyan-300 transition-colors line-clamp-1">
            {room.name}
          </h3>

          {/* Location & Capacity */}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1 rounded-xl ring-1 ring-slate-200/70 dark:ring-white/10">
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span className="truncate max-w-[175px]">{room.location}</span>
            </span>

            <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-1 rounded-xl ring-1 ring-indigo-500/15">
              <Users className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
              <span>{room.capacity} ที่นั่ง</span>
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 line-clamp-2 leading-relaxed min-h-[2.5rem]">
            {room.description || "ไม่มีรายละเอียดเพิ่มเติมสำหรับห้องประชุมนี้"}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="pt-3.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <CalendarCheck2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>ประวัติจอง {bookingCount} รายการ</span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() =>
                onToggleStatus(room, isAvailable ? "MAINTENANCE" : "AVAILABLE")
              }
              title={
                isAvailable
                  ? "เปลี่ยนสถานะเป็นปิดปรับปรุง"
                  : "เปิดใช้งานห้องประชุม"
              }
              className={`p-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                isAvailable
                  ? "text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25"
                  : "text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onEdit(room)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 transition cursor-pointer disabled:opacity-50"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>แก้ไข</span>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onDelete(room)}
              title="ลบห้องประชุม"
              className="p-2 rounded-xl text-rose-600 dark:text-rose-300 bg-rose-50/80 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

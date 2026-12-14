"use client";

import {
  Clock,
  Users,
  Building2,
  MonitorSpeaker,
  CheckCircle2,
  Hourglass,
  XCircle,
  Ban,
  Check,
  X,
  Pencil,
  Trash2,
} from "lucide-react";
import type { BookingRecord, BookingStatusType } from "./types";

interface BookingItemCardProps {
  booking: BookingRecord;
  isAdmin: boolean;
  isProcessing: boolean;
  onChangeStatus: (id: string, status: BookingStatusType) => void;
  onEdit: (booking: BookingRecord) => void;
  onDelete: (booking: BookingRecord) => void;
}

export default function BookingItemCard({
  booking,
  isAdmin,
  isProcessing,
  onChangeStatus,
  onEdit,
  onDelete,
}: BookingItemCardProps) {
  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Bangkok",
    });

  const formatThaiDate = (iso: string) =>
    new Date(iso).toLocaleDateString("th-TH", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Bangkok",
    });

  const renderStatusBadge = () => {
    switch (booking.status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" /> อนุมัติแล้ว
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-200 dark:ring-amber-500/30">
            <Hourglass className="w-3 h-3" /> รออนุมัติ
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-200 dark:ring-rose-500/30">
            <XCircle className="w-3 h-3" /> ไม่อนุมัติ
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 ring-1 ring-slate-200 dark:ring-white/10">
            <Ban className="w-3 h-3" /> ยกเลิกแล้ว
          </span>
        );
    }
  };

  return (
    <div className="group p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-indigo-300 dark:hover:ring-indigo-500/40 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.08)] hover:shadow-lg transition-all relative overflow-hidden">
      {/* แถบสีประจำห้องด้านซ้าย */}
      <div
        className={`w-1.5 inset-y-0 left-0 absolute bg-gradient-to-b ${
          booking.room.colorTheme || "from-indigo-600 to-cyan-500"
        }`}
      />

      <div className="pl-2 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* ข้อมูลรายการจอง */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[11px] font-semibold text-white px-2.5 py-0.5 rounded-full bg-gradient-to-r ${
                booking.room.colorTheme || "from-indigo-600 to-violet-600"
              }`}
            >
              {booking.room.code} • {booking.room.name}
            </span>
            {renderStatusBadge()}
          </div>

          <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
            {booking.title}
          </h3>

          {booking.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
              {booking.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-0.5">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400 shrink-0" />
              {formatThaiDate(booking.startTime)} •{" "}
              <strong className="text-slate-900 dark:text-white">
                {formatTime(booking.startTime)} - {formatTime(booking.endTime)}{" "}
                น.
              </strong>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-teal-600 dark:text-emerald-400 shrink-0" />
              <span>
                {booking.bookedBy} ({booking.attendees} คน)
              </span>
            </span>

            {booking.department && (
              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{booking.department}</span>
              </span>
            )}
          </div>

          {booking.equipments.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-1.5">
              <MonitorSpeaker className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {booking.equipments.map((eq) => (
                <span
                  key={eq.equipment.id}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 ring-1 ring-indigo-500/15"
                >
                  {eq.equipment.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ปุ่มดำเนินการ (อนุมัติ / ปฏิเสธ / แก้ไข / ลบ) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-white/10">
          {isAdmin && booking.status === "PENDING" && (
            <>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onChangeStatus(booking.id, "APPROVED")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>อนุมัติ</span>
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onChangeStatus(booking.id, "REJECTED")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 ring-1 ring-rose-200 dark:ring-rose-500/30 transition cursor-pointer disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>ไม่อนุมัติ</span>
              </button>
            </>
          )}

          {booking.status === "APPROVED" && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onChangeStatus(booking.id, "CANCELLED")}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-500/15 hover:text-amber-700 dark:hover:text-amber-300 transition cursor-pointer disabled:opacity-50"
              title="ยกเลิกรายการจองนี้"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>ยกเลิก</span>
            </button>
          )}

          <button
            type="button"
            disabled={isProcessing}
            onClick={() => onEdit(booking)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 transition cursor-pointer disabled:opacity-50"
            title="แก้ไขรายละเอียด"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>แก้ไข</span>
          </button>

          <button
            type="button"
            disabled={isProcessing}
            onClick={() => onDelete(booking)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50/70 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition cursor-pointer disabled:opacity-50"
            title="ลบรายการจอง"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

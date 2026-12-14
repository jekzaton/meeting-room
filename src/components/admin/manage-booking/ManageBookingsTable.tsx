"use client";

import {
  CheckCircle2,
  XCircle,
  Ban,
  CalendarCog,
  Trash2,
  Clock,
  DoorOpen,
  User,
  Building2,
  Phone,
  Smartphone,
  Users,
  MonitorSpeaker,
  CalendarX2,
  CalendarDays,
  MapPin,
} from "lucide-react";
import type { BookingStatusType, ManageBookingRecord } from "./types";

interface ManageBookingsTableProps {
  bookings: ManageBookingRecord[];
  startIndex?: number;
  processingId: string | null;
  onChangeStatus: (id: string, status: BookingStatusType) => void;
  onEdit: (booking: ManageBookingRecord) => void;
  onDelete: (booking: ManageBookingRecord) => void;
}

function formatDateTimeCompact(startIso: string, endIso: string) {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const sameDay =
    s.getFullYear() === e.getFullYear() &&
    s.getMonth() === e.getMonth() &&
    s.getDate() === e.getDate();

  const dateText = sameDay
    ? s.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : `${s.toLocaleDateString("th-TH", { day: "numeric", month: "short" })} – ${e.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" })}`;

  const timeText = `${s.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  })} – ${e.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  })} น.`;

  const diffMins = Math.max(0, Math.round((e.getTime() - s.getTime()) / 60000));
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  const durationLabel =
    hours > 0 && mins > 0
      ? `${hours} ชม. ${mins} น.`
      : hours > 0
        ? `${hours} ชม.`
        : `${mins} นาที`;

  return { dateText, timeText, durationLabel };
}

export default function ManageBookingsTable({
  bookings,
  startIndex = 0,
  processingId,
  onChangeStatus,
  onEdit,
  onDelete,
}: ManageBookingsTableProps) {
  if (bookings.length === 0) {
    return (
      <div className="text-center py-16 px-4 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-dashed border-slate-200 dark:border-white/15">
        <CalendarX2 className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-2.5" />
        <p className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-200">
          ไม่พบรายการจองห้องประชุมตามช่วงวันที่หรือเงื่อนไขที่เลือก
        </p>
        <p className="text-xs text-slate-400 mt-1">
          ลองปรับช่วงวันที่หรือล้างตัวกรองด้านบนเพื่อดูรายการทั้งหมด
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_16px_45px_-15px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] overflow-hidden">
      {/* Top Accent Line */}
      <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500" />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/95 dark:bg-slate-950/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3.5 pl-4 pr-2 w-11 text-center">#</th>
              <th className="py-3.5 px-3.5 w-[275px] min-w-[265px]">
                กำหนดการ & ห้องประชุม
              </th>
              <th className="py-3.5 px-3.5 min-w-[240px]">
                เรื่องที่ประชุม & อุปกรณ์
              </th>
              <th className="py-3.5 px-3.5 w-52">ผู้จอง / แผนก / ติดต่อ</th>
              <th className="py-3.5 px-4 min-w-[126px] text-center">สถานะ</th>
              <th className="sticky right-0 z-20 py-3.5 pl-3.5 pr-4 w-[162px] text-center bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-md border-l border-slate-200/60 dark:border-white/10 shadow-[-8px_0_16px_-10px_rgba(15,23,42,0.1)] dark:shadow-[-8px_0_16px_-10px_rgba(0,0,0,0.6)]">
                การจัดการ
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100/90 dark:divide-white/8 text-xs">
            {bookings.map((item, idx) => {
              const { dateText, timeText, durationLabel } =
                formatDateTimeCompact(item.startTime, item.endTime);
              const isBusy = processingId === item.id;

              const statusBadge = {
                PENDING: {
                  label: "รออนุมัติ",
                  cls: "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-300/80 dark:ring-amber-500/35",
                  dot: "bg-amber-500 animate-pulse",
                },
                APPROVED: {
                  label: "อนุมัติแล้ว",
                  cls: "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-300/80 dark:ring-emerald-500/35",
                  dot: "bg-emerald-500",
                },
                REJECTED: {
                  label: "ไม่อนุมัติ",
                  cls: "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-300/80 dark:ring-rose-500/35",
                  dot: "bg-rose-500",
                },
                CANCELLED: {
                  label: "ยกเลิกแล้ว",
                  cls: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 ring-1 ring-slate-200 dark:ring-white/10",
                  dot: "bg-slate-400",
                },
              }[item.status];

              const equipmentSummaryTitle = item.equipments
                .map((eq) => `${eq.equipment.name} (${eq.quantity} ชิ้น)`)
                .join(", ");

              return (
                <tr
                  key={item.id}
                  className="group hover:bg-indigo-50/40 dark:hover:bg-slate-800/55 transition-colors align-middle"
                >
                  {/* 1. ลำดับ */}
                  <td className="py-4 pl-4 pr-2 text-center font-mono font-semibold text-slate-400 tabular-nums">
                    {startIndex + idx + 1}
                  </td>

                  {/* 2. กำหนดการ & ห้องประชุม (โชว์ชื่อห้องประชุมครบทุกตัวอักษร) */}
                  <td className="py-4 px-3.5">
                    <div className="w-full p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/75 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-2.5">
                      {/* โซนวันที่และเวลา */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                            <CalendarDays className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400 shrink-0" />
                            <span>{dateText}</span>
                          </span>
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-700/70 text-[10px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                            {durationLabel}
                          </span>
                        </div>

                        <div className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 text-indigo-700 dark:text-cyan-300 font-mono font-bold text-[11px] tabular-nums ring-1 ring-indigo-500/20 shadow-2xs whitespace-nowrap">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{timeText}</span>
                        </div>
                      </div>

                      {/* โซนห้องประชุม (แสดงรหัส + ชื่อห้องเต็ม + สถานที่) */}
                      <div className="pt-2 border-t border-slate-200/75 dark:border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold font-mono text-white shadow-2xs shrink-0 bg-gradient-to-r ${
                              item.room.colorTheme ||
                              "from-indigo-600 via-violet-600 to-cyan-600"
                            }`}
                          >
                            <DoorOpen className="w-3 h-3 shrink-0" />
                            <span>{item.room.code}</span>
                          </span>

                          {item.room.location && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-400 truncate">
                              <MapPin className="w-2.5 h-2.5 text-rose-400 shrink-0" />
                              <span className="truncate">
                                {item.room.location}
                              </span>
                            </span>
                          )}
                        </div>

                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug break-words">
                          {item.room.name}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* 3. เรื่องที่ประชุม & อุปกรณ์ */}
                  <td className="py-4 px-3.5">
                    <div className="space-y-1.5 max-w-[330px]">
                      <p
                        title={item.title}
                        className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-indigo-700 dark:group-hover:text-cyan-300 transition-colors"
                      >
                        {item.title}
                      </p>

                      {item.description && (
                        <p
                          title={item.description}
                          className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed"
                        >
                          {item.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                          <Users className="w-3 h-3 text-indigo-500 dark:text-cyan-400" />
                          <span>{item.attendees} คน</span>
                        </span>

                        {item.equipments.length > 0 && (
                          <span
                            title={equipmentSummaryTitle}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-cyan-200 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 cursor-help max-w-[230px]"
                          >
                            <MonitorSpeaker className="w-3 h-3 shrink-0 text-indigo-600 dark:text-cyan-300" />
                            <span className="truncate">
                              {item.equipments[0].equipment.name} ×
                              {item.equipments[0].quantity}
                            </span>
                            {item.equipments.length > 1 && (
                              <span className="px-1 rounded bg-indigo-600 text-white text-[9px] font-bold shrink-0">
                                +{item.equipments.length - 1}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* 4. ผู้จอง / แผนก / เบอร์ติดต่อ */}
                  <td className="py-4 px-3.5">
                    <div className="space-y-1 max-w-[205px]">
                      <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                        <span className="truncate" title={item.bookedBy}>
                          {item.bookedBy}
                        </span>
                      </p>

                      {item.department && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Building2 className="w-3 h-3 text-violet-500 shrink-0" />
                          <span className="truncate" title={item.department}>
                            {item.department}
                          </span>
                        </p>
                      )}

                      {(item.internalPhone || item.mobilePhone) && (
                        <div className="flex flex-wrap items-center gap-1 pt-0.5 text-[10px]">
                          {item.internalPhone && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-cyan-500/15 font-bold text-teal-700 dark:text-cyan-300 tabular-nums">
                              <Phone className="w-2.5 h-2.5" />
                              <span>ภายใน {item.internalPhone}</span>
                            </span>
                          )}
                          {item.mobilePhone && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                              <Smartphone className="w-2.5 h-2.5" />
                              <span>{item.mobilePhone}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </td>

                  {/* 5. สถานะ */}
                  <td className="py-4 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${statusBadge.cls}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`}
                      />
                      <span>{statusBadge.label}</span>
                    </span>
                  </td>

                  {/* 6. การจัดการ */}
                  <td className="sticky right-0 z-10 py-3.5 pl-3.5 pr-4 whitespace-nowrap bg-white/95 dark:bg-slate-900/95 group-hover:bg-indigo-50/95 dark:group-hover:bg-slate-800/95 backdrop-blur-md border-l border-slate-100 dark:border-white/10 shadow-[-8px_0_16px_-10px_rgba(15,23,42,0.08)] dark:shadow-[-8px_0_16px_-10px_rgba(0,0,0,0.55)] transition-colors">
                    <div className="w-[134px] mx-auto flex flex-col gap-1.5">
                      {item.status !== "APPROVED" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onChangeStatus(item.id, "APPROVED")}
                          title="อนุมัติรายการจอง"
                          className="w-full inline-flex items-center justify-start gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-teal-600 hover:brightness-110 shadow-xs shadow-emerald-500/20 ring-1 ring-inset ring-white/20 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>อนุมัติ</span>
                        </button>
                      )}

                      {item.status === "PENDING" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onChangeStatus(item.id, "REJECTED")}
                          title="ไม่อนุมัติรายการจอง"
                          className="w-full inline-flex items-center justify-start gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold text-rose-700 dark:text-rose-200 bg-rose-50/90 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 ring-1 ring-rose-200/90 dark:ring-rose-500/30 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-300 shrink-0" />
                          <span>ไม่อนุมัติ</span>
                        </button>
                      )}

                      {(item.status === "APPROVED" ||
                        item.status === "PENDING") && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onChangeStatus(item.id, "CANCELLED")}
                          title="ยกเลิกรายการจอง"
                          className="w-full inline-flex items-center justify-start gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold text-amber-800 dark:text-amber-200 bg-amber-50/90 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25 ring-1 ring-amber-300/80 dark:ring-amber-500/30 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <Ban className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
                          <span>ยกเลิก</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onEdit(item)}
                        title="แก้ไขรายละเอียด / เลื่อนวัน-เวลา"
                        className="w-full inline-flex items-center justify-start gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50/90 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/90 dark:ring-indigo-500/30 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <CalendarCog className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400 shrink-0" />
                        <span>แก้ไข / เลื่อน</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onDelete(item)}
                        title="ลบรายการจองถาวร"
                        className="w-full inline-flex items-center justify-start gap-2 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100/85 dark:bg-slate-800/85 hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-700 dark:hover:text-rose-300 ring-1 ring-slate-200/80 dark:ring-white/10 hover:ring-rose-200 dark:hover:ring-rose-500/30 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>ลบรายการ</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

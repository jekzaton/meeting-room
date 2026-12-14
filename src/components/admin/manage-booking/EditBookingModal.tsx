"use client";

import { useState, useMemo, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Save,
  CalendarClock,
  DoorOpen,
  FileText,
  User,
  Users,
  Building2,
  Phone,
  Smartphone,
  MonitorSpeaker,
  Plus,
  Minus,
  Trash2,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import SearchableSelect from "@/components/common/SearchableSelect";
import {
  THIRTY_MIN_TIME_OPTIONS,
  addMinutesToTimeStr,
  combineLocalDateTime,
} from "@/components/booking/types";
import type {
  BookingStatusType,
  EditBookingPayload,
  ManageBookingRecord,
  ManageDepartmentOption,
  ManageEquipmentOption,
  ManageRoomOption,
} from "./types";

interface EditBookingModalProps {
  booking: ManageBookingRecord | null;
  rooms: ManageRoomOption[];
  departments: ManageDepartmentOption[];
  equipments: ManageEquipmentOption[];
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (id: string, payload: EditBookingPayload) => Promise<void>;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function toLocalDateInput(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toLocalTimeInput(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function EditBookingModal({
  booking,
  rooms,
  departments,
  equipments,
  isSubmitting,
  onClose,
  onSave,
}: EditBookingModalProps) {
  const isMounted = useIsMounted();

  const [title, setTitle] = useState(booking?.title || "");
  const [description, setDescription] = useState(booking?.description || "");
  const [roomId, setRoomId] = useState(booking?.roomId || "");
  const [startDate, setStartDate] = useState(
    booking ? toLocalDateInput(booking.startTime) : "",
  );
  const [endDate, setEndDate] = useState(
    booking ? toLocalDateInput(booking.endTime) : "",
  );
  const [startTime, setStartTime] = useState(
    booking ? toLocalTimeInput(booking.startTime) : "08:30",
  );
  const [endTime, setEndTime] = useState(
    booking ? toLocalTimeInput(booking.endTime) : "12:00",
  );
  const [attendees, setAttendees] = useState<number>(booking?.attendees || 1);
  const [bookedBy, setBookedBy] = useState(booking?.bookedBy || "");
  const [department, setDepartment] = useState(booking?.department || "");
  const [internalPhone, setInternalPhone] = useState(
    booking?.internalPhone || "",
  );
  const [mobilePhone, setMobilePhone] = useState(booking?.mobilePhone || "");
  const [status, setStatus] = useState<BookingStatusType>(
    booking?.status || "APPROVED",
  );
  const [selectedEquipments, setSelectedEquipments] = useState<
    Record<string, number>
  >(() => {
    const map: Record<string, number> = {};
    booking?.equipments.forEach((eq) => {
      map[eq.equipment.id] = eq.quantity;
    });
    return map;
  });
  const [eqPickerValue, setEqPickerValue] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!booking) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [booking, onClose]);

  const departmentOptions = useMemo(
    () =>
      departments.map((d) => ({
        value: d.dep_name,
        label: d.dep_name,
        badge: `#${d.dep_id}`,
        sublabel: d.dep_phone ? `โทรภายใน: ${d.dep_phone}` : undefined,
      })),
    [departments],
  );

  const equipmentSelectOptions = useMemo(
    () =>
      equipments.map((eq) => {
        const picked = (selectedEquipments[eq.id] || 0) > 0;
        return {
          value: eq.id,
          label: eq.name,
          badge: eq.code,
          sublabel: picked
            ? `เลือกไว้แล้ว (${selectedEquipments[eq.id]} ชิ้น)`
            : `หมวด: ${eq.category} • คงเหลือ ${eq.totalQty} ชิ้น`,
          disabled: picked || eq.totalQty <= 0,
        };
      }),
    [equipments, selectedEquipments],
  );

  const pickedEquipments = useMemo(() => {
    return Object.entries(selectedEquipments)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const info = equipments.find((e) => e.id === id);
        return info ? { ...info, qty } : null;
      })
      .filter((x): x is ManageEquipmentOption & { qty: number } => Boolean(x));
  }, [selectedEquipments, equipments]);

  // รวมตัวเลือกเวลาทั้งหมด (รองรับเวลาเดิมของรายการด้วยแม้ไม่อยู่ในรอบ 30 นาที)
  const startTimeOptions = useMemo(() => {
    const set = new Set(THIRTY_MIN_TIME_OPTIONS);
    if (startTime) set.add(startTime);
    return Array.from(set).sort();
  }, [startTime]);

  const endTimeOptions = useMemo(() => {
    const set = new Set(THIRTY_MIN_TIME_OPTIONS);
    if (endTime) set.add(endTime);
    return Array.from(set).sort();
  }, [endTime]);

  if (!isMounted || !booking) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");

    const sDate = combineLocalDateTime(startDate, startTime);
    const eDate = combineLocalDateTime(endDate, endTime);

    if (!sDate || !eDate) {
      setLocalError("กรุณาระบุวันที่และเวลาให้ครบถ้วน");
      return;
    }
    if (eDate <= sDate) {
      setLocalError("วันและเวลาสิ้นสุดต้องมากกว่าวันและเวลาเริ่มต้น");
      return;
    }
    if (title.trim().length < 2) {
      setLocalError("กรุณาระบุเรื่องที่ประชุมอย่างน้อย 2 ตัวอักษร");
      return;
    }
    if (!internalPhone.trim()) {
      setLocalError("กรุณาระบุเบอร์โทรภายใน (หน่วยงาน)");
      return;
    }

    await onSave(booking.id, {
      title: title.trim(),
      description: description.trim() || null,
      roomId,
      startTime: sDate.toISOString(),
      endTime: eDate.toISOString(),
      attendees,
      bookedBy: bookedBy.trim(),
      department: department.trim() || null,
      internalPhone: internalPhone.trim() || null,
      mobilePhone: mobilePhone.trim() || null,
      status,
      equipments: pickedEquipments.map((item) => ({
        equipmentId: item.id,
        quantity: item.qty,
      })),
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="แก้ไขรายการจองห้องประชุม"
      className="fixed inset-0 z-[9990] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 shrink-0" />

        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#090D16] via-[#1E1B4B] to-[#0F2942] text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-cyan-200 mb-1">
              <CalendarClock className="w-3.5 h-3.5" /> แก้ไข /
              เลื่อนกำหนดการจอง
            </span>
            <h2 className="text-base sm:text-lg font-bold">
              แก้ไขรายละเอียดรายการจองห้องประชุม
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/25 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs"
        >
          {localError && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-200 font-semibold">
              {localError}
            </div>
          )}

          {/* ห้องประชุม + สถานะการจอง */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <DoorOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
                <span>
                  ห้องประชุม <span className="text-rose-500">*</span>
                </span>
              </label>
              <select
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.code} • {r.name} (จุ {r.capacity} คน)
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>สถานะการอนุมัติ</span>
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BookingStatusType)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="APPROVED">อนุมัติใช้งานแล้ว</option>
                <option value="PENDING">รอพิจารณาอนุมัติ</option>
                <option value="REJECTED">ไม่อนุมัติ</option>
                <option value="CANCELLED">ยกเลิกการจอง</option>
              </select>
            </div>
          </div>

          {/* โซนเลื่อนวันและเวลาประชุม */}
          <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 ring-1 ring-indigo-200/80 dark:ring-indigo-500/25 space-y-3">
            <p className="font-bold text-indigo-800 dark:text-cyan-300 flex items-center gap-1.5">
              <CalendarClock className="w-4 h-4" />
              <span>วันและเวลาประชุม (เลื่อนวันหรือปรับเวลาได้ที่นี่)</span>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  วันที่เริ่มต้น
                </span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (endDate < e.target.value) setEndDate(e.target.value);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-base sm:text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
                />
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  วันที่สิ้นสุด
                </span>
                <input
                  type="date"
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-base sm:text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
                />
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  เวลาเริ่มต้น
                </span>
                <div className="relative">
                  <select
                    value={startTime}
                    onChange={(e) => {
                      setStartTime(e.target.value);
                      setEndTime(addMinutesToTimeStr(e.target.value, 30));
                    }}
                    className="appearance-none w-full pl-3 pr-8 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-base sm:text-xs font-bold font-mono text-slate-900 dark:text-white cursor-pointer"
                  >
                    {startTimeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t} น.
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-2" />
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  เวลาสิ้นสุด
                </span>
                <div className="relative">
                  <select
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="appearance-none w-full pl-3 pr-8 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-base sm:text-xs font-bold font-mono text-indigo-700 dark:text-cyan-300 cursor-pointer"
                  >
                    {endTimeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t} น.
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-indigo-500 dark:text-cyan-400 pointer-events-none absolute right-2.5 top-2" />
                </div>
              </div>
            </div>
          </div>

          {/* หัวข้อการประชุม */}
          <div>
            <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
              <span>
                เรื่อง / หัวข้อการประชุม{" "}
                <span className="text-rose-500">*</span>
              </span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* ผู้จอง + จำนวนผู้เข้าร่วม */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <User className="w-3.5 h-3.5 text-sky-600" />
                <span>
                  ชื่อ-นามสกุลผู้จอง <span className="text-rose-500">*</span>
                </span>
              </label>
              <input
                type="text"
                value={bookedBy}
                onChange={(e) => setBookedBy(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <span>ผู้เข้าร่วม (คน)</span>
              </label>
              <input
                type="number"
                min={1}
                value={attendees}
                onChange={(e) => setAttendees(Number(e.target.value) || 1)}
                required
                className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-xs font-bold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {/* แผนก */}
          <SearchableSelect
            label="แผนก / กลุ่มงาน"
            placeholder="-- เลือกแผนก / กลุ่มงาน --"
            searchPlaceholder="พิมพ์ค้นหาแผนก..."
            icon={<Building2 className="w-4 h-4" />}
            value={department}
            onChange={(val) => {
              setDepartment(val);
              const matched = departments.find((d) => d.dep_name === val);
              if (matched?.dep_phone && !internalPhone) {
                setInternalPhone(matched.dep_phone);
              }
            }}
            options={departmentOptions}
          />

          {/* เบอร์โทรภายใน (บังคับกรอก) & เบอร์โทรส่วนตัว */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <Phone className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
                <span>
                  เบอร์โทรภายใน (หน่วยงาน){" "}
                  <span className="text-rose-500">*</span>
                </span>
              </label>
              <input
                type="text"
                maxLength={30}
                value={internalPhone}
                onChange={(e) => setInternalPhone(e.target.value)}
                placeholder="เช่น 110, 260"
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white tabular-nums"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <Smartphone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300" />
                <span>เบอร์โทรส่วนตัว (มือถือ)</span>
              </label>
              <input
                type="tel"
                maxLength={30}
                value={mobilePhone}
                onChange={(e) => setMobilePhone(e.target.value)}
                placeholder="เช่น 08x-xxx-xxxx"
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {/* รายละเอียดเพิ่มเติม */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              รายละเอียดเพิ่มเติม
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-xs text-slate-900 dark:text-white"
            />
          </div>

          {/* อุปกรณ์โสตฯ (พิมพ์ค้นหา + ปรับจำนวน +/-) */}
          {equipments.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                <MonitorSpeaker className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                <span>อุปกรณ์โสตทัศนูปกรณ์</span>
              </label>

              <SearchableSelect
                placeholder="+ พิมพ์ค้นหาเพื่อเพิ่มอุปกรณ์โสตฯ..."
                searchPlaceholder="พิมพ์ชื่อหรือรหัสอุปกรณ์..."
                allowClear={false}
                icon={<MonitorSpeaker className="w-4 h-4" />}
                value={eqPickerValue}
                onChange={(eqId) => {
                  if (!eqId) return;
                  setSelectedEquipments((prev) => ({ ...prev, [eqId]: 1 }));
                  setEqPickerValue("");
                }}
                options={equipmentSelectOptions}
              />

              {pickedEquipments.length > 0 && (
                <div className="space-y-1.5">
                  {pickedEquipments.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 flex items-center justify-between gap-2"
                    >
                      <span className="font-bold text-slate-900 dark:text-white truncate">
                        {item.code} • {item.name}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="inline-flex items-center rounded-xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-white/15 p-0.5">
                          <button
                            type="button"
                            disabled={item.qty <= 1}
                            onClick={() =>
                              setSelectedEquipments((prev) => ({
                                ...prev,
                                [item.id]: Math.max(1, item.qty - 1),
                              }))
                            }
                            className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center font-bold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            disabled={item.qty >= item.totalQty}
                            onClick={() =>
                              setSelectedEquipments((prev) => ({
                                ...prev,
                                [item.id]: Math.min(
                                  item.totalQty,
                                  item.qty + 1,
                                ),
                              }))
                            }
                            className="w-6 h-6 rounded-lg flex items-center justify-center text-indigo-600 dark:text-cyan-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedEquipments((prev) => {
                              const next = { ...prev };
                              delete next[item.id];
                              return next;
                            })
                          }
                          className="p-1.5 rounded-xl text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-2xl font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              ยกเลิก
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-indigo-600/25 transition cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>
                {isSubmitting ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

"use client";

import { useState, useMemo } from "react";
import {
  FileText,
  User,
  Building2,
  Users,
  Phone,
  Smartphone,
  MonitorSpeaker,
  CheckCircle2,
  Send,
  CalendarClock,
  DoorOpen,
  Sparkles,
  Plus,
  Minus,
  Trash2,
  PackageCheck,
} from "lucide-react";
import SearchableSelect from "@/components/common/SearchableSelect";
import type {
  BookingRoomItem,
  DepartmentSelectItem,
  EquipmentSelectItem,
  TimeSlotInput,
} from "./types";

interface BookingDetailsFormProps {
  title: string;
  description: string;
  bookedBy: string;
  department: string;
  internalPhone: string;
  mobilePhone: string;
  attendees: number;
  selectedEquipments: Record<string, number>;
  selectedRoom: BookingRoomItem | null;
  startDate: string;
  endDate: string;
  timeSlots: TimeSlotInput[];
  departments: DepartmentSelectItem[];
  equipments: EquipmentSelectItem[];
  isAdmin: boolean;
  isSubmitting: boolean;
  canSubmit: boolean;
  onTitleChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onBookedByChange: (val: string) => void;
  onDepartmentChange: (val: string) => void;
  onInternalPhoneChange: (val: string) => void;
  onMobilePhoneChange: (val: string) => void;
  onAttendeesChange: (val: number) => void;
  onToggleEquipment: (equipmentId: string, maxQty: number) => void;
  onChangeEquipmentQty: (
    equipmentId: string,
    qty: number,
    maxQty: number,
  ) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function BookingDetailsForm({
  title,
  description,
  bookedBy,
  department,
  internalPhone,
  mobilePhone,
  attendees,
  selectedEquipments,
  selectedRoom,
  startDate,
  endDate,
  timeSlots,
  departments,
  equipments,
  isAdmin,
  isSubmitting,
  canSubmit,
  onTitleChange,
  onDescriptionChange,
  onBookedByChange,
  onDepartmentChange,
  onInternalPhoneChange,
  onMobilePhoneChange,
  onAttendeesChange,
  onToggleEquipment,
  onChangeEquipmentQty,
  onSubmit,
}: BookingDetailsFormProps) {
  const [pickerValue, setPickerValue] = useState("");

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

  // ตัวเลือกอุปกรณ์สำหรับ SearchableSelect (ปิดการเลือกซ้ำหากถูกเลือกไว้แล้ว หรือหมดสต็อก)
  const equipmentSelectOptions = useMemo(
    () =>
      equipments.map((eq) => {
        const alreadyPicked = (selectedEquipments[eq.id] || 0) > 0;
        const outOfStock = eq.totalQty <= 0;
        return {
          value: eq.id,
          label: eq.name,
          badge: eq.code,
          sublabel: outOfStock
            ? "อุปกรณ์ไม่พร้อมใช้งาน (0 ชิ้น)"
            : alreadyPicked
              ? `เลือกไว้แล้ว (${selectedEquipments[eq.id]} ชิ้น)`
              : `หมวด: ${eq.category} • คงเหลือ ${eq.totalQty} ชิ้น`,
          disabled: alreadyPicked || outOfStock,
        };
      }),
    [equipments, selectedEquipments],
  );

  // รายการอุปกรณ์ที่ผู้ใช้เลือกแล้ว
  const pickedEquipmentItems = useMemo(() => {
    return Object.entries(selectedEquipments)
      .filter(([, qty]) => qty > 0)
      .map(([eqId, qty]) => {
        const info = equipments.find((e) => e.id === eqId);
        return info ? { ...info, qty } : null;
      })
      .filter((item): item is EquipmentSelectItem & { qty: number } =>
        Boolean(item),
      );
  }, [selectedEquipments, equipments]);

  const totalEquipmentUnits = useMemo(
    () => pickedEquipmentItems.reduce((sum, item) => sum + item.qty, 0),
    [pickedEquipmentItems],
  );

  const handlePickEquipmentFromSearch = (eqId: string) => {
    if (!eqId) return;
    const found = equipments.find((e) => e.id === eqId);
    if (!found || found.totalQty <= 0) return;
    if (!selectedEquipments[eqId]) {
      onToggleEquipment(eqId, found.totalQty);
    }
    setPickerValue("");
  };

  const formatDateThai = (dateStr: string) => {
    if (!dateStr) return "-";
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] dark:shadow-[0_18px_45px_-15px_rgba(0,0,0,0.55)] overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500" />

        <div className="p-5 sm:p-6 space-y-4">
          {/* Step Title */}
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-sm shrink-0">
              3
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                รายละเอียดการประชุม
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                กรอกหัวข้อการประชุม ข้อมูลติดต่อ และอุปกรณ์ที่ต้องการ
              </p>
            </div>
          </div>

          {/* Live Summary Pill Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-violet-50/60 to-cyan-50/70 dark:from-indigo-950/50 dark:via-slate-800/80 dark:to-cyan-950/40 ring-1 ring-indigo-200/80 dark:ring-indigo-500/25 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-cyan-300">
                <Sparkles className="w-3.5 h-3.5" /> ห้องประชุมที่เลือก
              </span>
              {selectedRoom && (
                <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-lg bg-indigo-600 text-white">
                  {selectedRoom.code}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <DoorOpen className="w-4 h-4 text-indigo-600 dark:text-cyan-400 shrink-0" />
              <span className="truncate">
                {selectedRoom
                  ? selectedRoom.name
                  : "ค้นหาและคลิกเลือกห้องว่างด้านซ้าย"}
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 pt-0.5">
              <CalendarClock className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400 shrink-0" />
              <span>
                {startDate === endDate
                  ? formatDateThai(startDate)
                  : `${formatDateThai(startDate)} – ${formatDateThai(endDate)}`}
              </span>
              <span>•</span>
              <span className="font-semibold text-indigo-700 dark:text-cyan-300">
                {timeSlots
                  .map((s) => `${s.startTime}–${s.endTime} น.`)
                  .join(", ")}
              </span>
            </div>
          </div>

          {/* เรื่องที่ประชุม */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
              <span>
                เรื่อง / หัวข้อการประชุม{" "}
                <span className="text-rose-500">*</span>
              </span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="เช่น ประชุมคณะกรรมการพัฒนาระบบคุณภาพ (HA)"
              required
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* คนจอง + จำนวนผู้เข้าร่วม */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <User className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>
                  ชื่อ-นามสกุลผู้จอง <span className="text-rose-500">*</span>
                </span>
              </label>
              <input
                type="text"
                value={bookedBy}
                onChange={(e) => onBookedByChange(e.target.value)}
                placeholder="ระบุชื่อ-นามสกุล"
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  ผู้เข้าร่วม (คน) <span className="text-rose-500">*</span>
                </span>
              </label>
              <input
                type="number"
                min={1}
                max={selectedRoom?.capacity || 1000}
                value={attendees}
                onChange={(e) => onAttendeesChange(Number(e.target.value) || 1)}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 tabular-nums"
              />
            </div>
          </div>

          {/* แผนก / กลุ่มงาน (SearchableSelect) */}
          <SearchableSelect
            label="แผนก / กลุ่มงานที่ขอใช้ห้อง"
            placeholder="-- เลือกแผนก / กลุ่มงาน --"
            searchPlaceholder="พิมพ์ชื่อแผนกหรือเบอร์โทรภายใน..."
            icon={<Building2 className="w-4 h-4" />}
            value={department}
            onChange={onDepartmentChange}
            options={departmentOptions}
          />

          {/* เบอร์โทรภายใน (บังคับกรอก) & เบอร์โทรส่วนตัว */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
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
                onChange={(e) => onInternalPhoneChange(e.target.value)}
                placeholder="เช่น 110, 260"
                required
                className={`w-full px-3.5 py-2.5 rounded-2xl border bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 tabular-nums ${
                  !internalPhone.trim()
                    ? "border-amber-300/90 dark:border-amber-500/40 focus:ring-amber-500"
                    : "border-slate-200 dark:border-white/10 focus:ring-indigo-500"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <Smartphone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300" />
                <span>เบอร์โทรส่วนตัว (มือถือ)</span>
              </label>
              <input
                type="tel"
                maxLength={30}
                value={mobilePhone}
                onChange={(e) => onMobilePhoneChange(e.target.value)}
                placeholder="เช่น 08x-xxx-xxxx"
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 tabular-nums"
              />
            </div>
          </div>

          {/* รายละเอียดเพิ่มเติม */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              รายละเอียดเพิ่มเติม / รูปแบบจัดโต๊ะ
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder="เช่น จัดโต๊ะแบบตัว U, ขอเปิดระบบประชุมออนไลน์..."
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* ส่วนขอเบิกอุปกรณ์โสตทัศนูปกรณ์เพิ่มเติม (พิมพ์ค้นหาก่อนเลือก + ปรับจำนวน +/-) */}
          {equipments.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <MonitorSpeaker className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                  <span>ขอเบิกอุปกรณ์โสตฯ เพิ่มเติม</span>
                </label>

                {pickedEquipmentItems.length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-cyan-300 ring-1 ring-indigo-500/25 tabular-nums">
                    <PackageCheck className="w-3 h-3" />
                    <span>
                      เลือก {pickedEquipmentItems.length} รายการ (
                      {totalEquipmentUnits} ชิ้น)
                    </span>
                  </span>
                )}
              </div>

              {/* SearchableSelect ค้นหาและเลือกเพิ่มอุปกรณ์ */}
              <SearchableSelect
                placeholder="+ พิมพ์ค้นหาและเลือกอุปกรณ์โสตฯ..."
                searchPlaceholder="พิมพ์ชื่ออุปกรณ์, รหัส หรือหมวดหมู่..."
                emptyMessage="ไม่พบอุปกรณ์ที่ตรงกับคำค้นหา"
                allowClear={false}
                icon={<MonitorSpeaker className="w-4 h-4" />}
                value={pickerValue}
                onChange={handlePickEquipmentFromSearch}
                options={equipmentSelectOptions}
              />

              {/* รายการอุปกรณ์ที่เลือกแล้ว (ปรับเพิ่ม/ลดจำนวนหรือลบออก) */}
              {pickedEquipmentItems.length > 0 ? (
                <div className="space-y-2">
                  {pickedEquipmentItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl bg-gradient-to-r from-indigo-50/75 via-violet-50/40 to-cyan-50/50 dark:from-indigo-950/45 dark:via-slate-800/75 dark:to-cyan-950/35 ring-1 ring-indigo-200/85 dark:ring-indigo-500/30 flex items-center justify-between gap-2.5 transition-all"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold font-mono bg-indigo-600/10 dark:bg-cyan-400/15 text-indigo-700 dark:text-cyan-300 shrink-0">
                            {item.code}
                          </span>
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {item.name}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.category} • สูงสุด {item.totalQty} ชิ้น
                        </p>
                      </div>

                      {/* Stepper ปุ่ม - / จำนวน / + และปุ่มลบ */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="inline-flex items-center rounded-xl bg-white dark:bg-slate-900 ring-1 ring-slate-200/90 dark:ring-white/15 p-0.5 shadow-2xs">
                          <button
                            type="button"
                            disabled={item.qty <= 1}
                            onClick={() =>
                              onChangeEquipmentQty(
                                item.id,
                                item.qty - 1,
                                item.totalQty,
                              )
                            }
                            aria-label={`ลดจำนวน ${item.name}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>

                          <span className="w-8 text-center text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                            {item.qty}
                          </span>

                          <button
                            type="button"
                            disabled={item.qty >= item.totalQty}
                            onClick={() =>
                              onChangeEquipmentQty(
                                item.id,
                                item.qty + 1,
                                item.totalQty,
                              )
                            }
                            aria-label={`เพิ่มจำนวน ${item.name}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-indigo-600 dark:text-cyan-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onToggleEquipment(item.id, item.totalQty)
                          }
                          title="นำรายการนี้ออก"
                          aria-label={`ลบ ${item.name}`}
                          className="p-2 rounded-xl text-rose-600 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 dark:text-slate-500 px-1">
                  ยังไม่ได้เลือกอุปกรณ์โสตฯ (หากต้องการใช้งาน
                  สามารถพิมพ์ค้นหาด้านบนเพื่อเพิ่มรายการ)
                </p>
              )}
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !canSubmit}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-indigo-600/25 ring-1 ring-white/20 transition cursor-pointer disabled:opacity-45 disabled:pointer-events-none"
            >
              {isAdmin ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? "กำลังบันทึกการจอง..."
                  : isAdmin
                    ? "ยืนยันการจอง (อนุมัติทันที)"
                    : "ส่งคำขอจองห้องประชุม"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

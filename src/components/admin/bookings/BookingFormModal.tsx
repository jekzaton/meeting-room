"use client";

import { useState } from "react";
import {
  X,
  CalendarPlus,
  Pencil,
  DoorOpen,
  Users,
  Building2,
  FileText,
  MonitorSpeaker,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type {
  BookingRecord,
  BookingFormPayload,
  RoomOption,
  EquipmentOption,
} from "./types";

interface BookingFormModalProps {
  isOpen: boolean;
  editingBooking: BookingRecord | null;
  rooms: RoomOption[];
  equipments: EquipmentOption[];
  defaultBookedBy: string;
  isAdmin: boolean;
  isSubmitting: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (payload: BookingFormPayload, editId?: string) => Promise<void>;
}

function toLocalDateInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toLocalTimeInput(iso?: string, fallback = "09:00"): string {
  if (!iso) return fallback;
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function BookingFormModal({
  isOpen,
  editingBooking,
  rooms,
  equipments,
  defaultBookedBy,
  isAdmin,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: BookingFormModalProps) {
  const availableRooms = rooms.filter((r) => r.status === "AVAILABLE");

  const [title, setTitle] = useState(() => editingBooking?.title || "");
  const [description, setDescription] = useState(
    () => editingBooking?.description || "",
  );
  const [roomId, setRoomId] = useState(
    () => editingBooking?.roomId || availableRooms[0]?.id || rooms[0]?.id || "",
  );
  const [dateStr, setDateStr] = useState(() =>
    toLocalDateInput(editingBooking?.startTime),
  );
  const [startTimeStr, setStartTimeStr] = useState(() =>
    toLocalTimeInput(editingBooking?.startTime, "09:00"),
  );
  const [endTimeStr, setEndTimeStr] = useState(() =>
    toLocalTimeInput(editingBooking?.endTime, "12:00"),
  );
  const [attendees, setAttendees] = useState<number>(
    () => editingBooking?.attendees || 10,
  );
  const [bookedBy, setBookedBy] = useState(
    () => editingBooking?.bookedBy || defaultBookedBy,
  );
  const [department, setDepartment] = useState(
    () => editingBooking?.department || "",
  );
  const [status, setStatus] = useState<"PENDING" | "APPROVED">(() =>
    editingBooking?.status === "PENDING"
      ? "PENDING"
      : isAdmin
        ? "APPROVED"
        : "PENDING",
  );
  const [selectedEquipments, setSelectedEquipments] = useState<string[]>(() =>
    editingBooking ? editingBooking.equipments.map((e) => e.equipment.id) : [],
  );

  if (!isOpen) return null;

  const toggleEquipment = (id: string) => {
    setSelectedEquipments((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const startIso = new Date(`${dateStr}T${startTimeStr}:00`).toISOString();
    const endIso = new Date(`${dateStr}T${endTimeStr}:00`).toISOString();

    await onSubmit(
      {
        title,
        description,
        roomId,
        startTime: startIso,
        endTime: endIso,
        attendees: Number(attendees) || 1,
        bookedBy,
        department,
        status,
        equipmentIds: selectedEquipments,
      },
      editingBooking?.id,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gradient Modal Header */}
        <div className="p-6 bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#0F2942] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center">
              {editingBooking ? (
                <Pencil className="w-5 h-5 text-cyan-300" />
              ) : (
                <CalendarPlus className="w-5 h-5 text-cyan-300" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {editingBooking
                  ? "แก้ไขรายละเอียดการจองห้องประชุม"
                  : "สร้างรายการจองห้องประชุมใหม่"}
              </h2>
              <p className="text-xs text-indigo-200">
                ระบบจะตรวจสอบช่วงเวลาซ้อนทับให้อัตโนมัติก่อนบันทึก
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleFormSubmit}
          className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
        >
          {serverError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-200 font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {/* หัวข้อการประชุม */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              หัวข้อการประชุม / กิจกรรม <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น ประชุมคณะกรรมการพัฒนาคุณภาพ (HA) ประจำเดือน"
              required
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* ห้องประชุม + จำนวนผู้เข้าร่วม */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                เลือกห้องประชุม <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <DoorOpen className="w-4 h-4 text-indigo-500 absolute left-3.5 top-3" />
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {rooms.map((r) => (
                    <option
                      key={r.id}
                      value={r.id}
                      disabled={r.status === "MAINTENANCE"}
                    >
                      {r.code} • {r.name} (จุ {r.capacity} คน)
                      {r.status === "MAINTENANCE" ? " [ปิดปรับปรุง]" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                จำนวนผู้เข้าร่วม (คน)
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-teal-600 absolute left-3.5 top-3" />
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={attendees}
                  onChange={(e) => setAttendees(Number(e.target.value))}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* วันที่ + เวลาเริ่ม + เวลาสิ้นสุด */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                วันที่ใช้งาน <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                เวลาเริ่มต้น <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={startTimeStr}
                onChange={(e) => setStartTimeStr(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                เวลาสิ้นสุด <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={endTimeStr}
                onChange={(e) => setEndTimeStr(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* ผู้ขอใช้ห้อง + หน่วยงาน */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                ชื่อผู้ขอใช้ห้อง <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={bookedBy}
                onChange={(e) => setBookedBy(e.target.value)}
                placeholder="เช่น นพ.สมชาย ใจดี"
                required
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                กลุ่มงาน / หน่วยงาน
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="เช่น กลุ่มการพยาบาล / ศูนย์คอมพิวเตอร์"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* เลือกอุปกรณ์เสริม */}
          {equipments.length > 0 && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <MonitorSpeaker className="w-3.5 h-3.5 text-indigo-500" />
                <span>ขอใช้อุปกรณ์โสตทัศนูปกรณ์เพิ่มเติม</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {equipments.map((eq) => {
                  const checked = selectedEquipments.includes(eq.id);
                  return (
                    <button
                      type="button"
                      key={eq.id}
                      onClick={() => toggleEquipment(eq.id)}
                      className={`p-2.5 rounded-xl text-left text-xs font-medium transition flex items-center justify-between gap-2 cursor-pointer ${
                        checked
                          ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 ring-2 ring-indigo-500"
                          : "bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="truncate">{eq.name}</span>
                      {checked && (
                        <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-cyan-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* รายละเอียดเพิ่มเติม + สถานะ (เฉพาะ Admin) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className={isAdmin ? "sm:col-span-8" : "sm:col-span-12"}>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>รายละเอียด / หมายเหตุเพิ่มเติม</span>
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ระบุรูปแบบการจัดโต๊ะ หรือหมายเหตุเพิ่มเติม (ถ้ามี)"
                className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {isAdmin && (
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  สถานะการอนุมัติ
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "PENDING" | "APPROVED")
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="APPROVED">อนุมัติทันที (Approved)</option>
                  <option value="PENDING">รออนุมัติ (Pending)</option>
                </select>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-105 shadow-lg shadow-indigo-600/25 transition cursor-pointer disabled:opacity-60"
            >
              {isSubmitting
                ? "กำลังบันทึก..."
                : editingBooking
                  ? "บันทึกการแก้ไข"
                  : "ยืนยันการจองห้องประชุม"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

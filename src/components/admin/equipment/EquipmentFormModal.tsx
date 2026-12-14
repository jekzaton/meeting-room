"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  MonitorSpeaker,
  Pencil,
  Hash,
  Layers,
  Tag,
  AlertCircle,
  CheckCircle2,
  Wrench,
  Save,
  Plus,
} from "lucide-react";
import {
  EQUIPMENT_CATEGORIES,
  type EquipmentRecord,
  type EquipmentFormPayload,
  type EquipmentStatusType,
} from "./types";

interface EquipmentFormModalProps {
  isOpen: boolean;
  editingEquipment: EquipmentRecord | null;
  isSubmitting: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (payload: EquipmentFormPayload, editId?: string) => Promise<void>;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function EquipmentFormModal({
  isOpen,
  editingEquipment,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: EquipmentFormModalProps) {
  const isMounted = useIsMounted();

  const [name, setName] = useState(() => editingEquipment?.name || "");
  const [code, setCode] = useState(() => editingEquipment?.code || "");
  const [category, setCategory] = useState(
    () => editingEquipment?.category || EQUIPMENT_CATEGORIES[0].name,
  );
  const [totalQty, setTotalQty] = useState<number>(
    () => editingEquipment?.totalQty || 1,
  );
  const [status, setStatus] = useState<EquipmentStatusType>(
    () => editingEquipment?.status || "ACTIVE",
  );

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isMounted || !isOpen) return null;

  const isActiveStatus = status === "ACTIVE";

  const handleToggleStatus = () => {
    setStatus((prev) => (prev === "ACTIVE" ? "MAINTENANCE" : "ACTIVE"));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(
      {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        category: category.trim(),
        totalQty: Number(totalQty) || 1,
        status,
      },
      editingEquipment?.id,
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        editingEquipment ? "แก้ไขข้อมูลอุปกรณ์" : "เพิ่มอุปกรณ์โสตฯ ใหม่"
      }
      className="fixed inset-0 z-[9995] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-[0_28px_70px_-15px_rgba(15,23,42,0.45)] dark:shadow-[0_32px_80px_-15px_rgba(0,0,0,0.85)] overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Gradient Hairline */}
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500" />

        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#090D16] via-[#1E1B4B] to-[#0F2942] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/12 ring-1 ring-white/20 flex items-center justify-center shrink-0">
              {editingEquipment ? (
                <Pencil className="w-4 h-4 text-cyan-300" />
              ) : (
                <MonitorSpeaker className="w-5 h-5 text-cyan-300" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold tracking-tight truncate">
                {editingEquipment
                  ? "แก้ไขข้อมูลอุปกรณ์"
                  : "เพิ่มอุปกรณ์โสตฯ ใหม่"}
              </h2>
              <p className="text-[11px] sm:text-xs text-indigo-200/85 truncate">
                ระบุรหัส ชื่ออุปกรณ์ หมวดหมู่ และจำนวนชุดที่พร้อมให้บริการ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/25 text-white transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {serverError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-200 font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {/* รหัสอุปกรณ์ + จำนวน */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-6">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                รหัสอุปกรณ์ <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="เช่น EQ-001"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-sm font-mono font-bold text-slate-900 dark:text-white uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="sm:col-span-6">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                จำนวนทั้งหมด (ชุด/ชิ้น) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-indigo-500 dark:text-cyan-400 absolute left-3.5 top-2.5 pointer-events-none" />
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={totalQty}
                  onChange={(e) => setTotalQty(Number(e.target.value))}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-sm font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* ชื่ออุปกรณ์ */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ชื่ออุปกรณ์ <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น ชุดประชุมทางไกล Video Conference 4K"
              required
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* หมวดหมู่ (พิมพ์เองหรือกดเลือกจากป้ายด่วน) */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              หมวดหมู่อุปกรณ์ <span className="text-rose-500">*</span>
            </label>
            <div className="relative mb-2.5">
              <Tag className="w-4 h-4 text-indigo-500 dark:text-cyan-400 absolute left-3.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="เลือกจากปุ่มด้านล่าง หรือพิมพ์หมวดหมู่ใหม่..."
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Preset Category Chips */}
            <div className="flex flex-wrap gap-1.5">
              {EQUIPMENT_CATEGORIES.map((cat) => {
                const active = category === cat.name;
                return (
                  <button
                    type="button"
                    key={cat.name}
                    onClick={() => setCategory(cat.name)}
                    className={`px-3 py-1 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? `bg-gradient-to-r ${cat.gradient} text-white shadow-xs`
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* สถานะความพร้อมใช้งาน (Premium Interactive Toggle Switch Card) */}
          <div className="pt-0.5">
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              สถานะความพร้อมใช้งาน
            </label>

            <div
              role="switch"
              aria-checked={isActiveStatus}
              tabIndex={0}
              onClick={handleToggleStatus}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleToggleStatus();
                }
              }}
              className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer select-none flex items-center justify-between gap-4 ${
                isActiveStatus
                  ? "bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-white dark:from-emerald-950/45 dark:via-teal-950/25 dark:to-slate-900/90 border-emerald-300/90 dark:border-emerald-500/35 ring-1 ring-emerald-500/15"
                  : "bg-gradient-to-r from-amber-50/90 via-orange-50/60 to-white dark:from-amber-950/45 dark:via-orange-950/25 dark:to-slate-900/90 border-amber-300/90 dark:border-amber-500/35 ring-1 ring-amber-500/15"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0 transition-all duration-200 ${
                    isActiveStatus
                      ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25"
                      : "bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/25"
                  }`}
                >
                  {isActiveStatus ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Wrench className="w-5 h-5" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs sm:text-sm font-bold transition-colors ${
                        isActiveStatus
                          ? "text-emerald-900 dark:text-emerald-200"
                          : "text-amber-900 dark:text-amber-200"
                      }`}
                    >
                      {isActiveStatus
                        ? "พร้อมใช้งาน (Active)"
                        : "ซ่อมบำรุง / งดใช้งาน (Maintenance)"}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActiveStatus
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      }`}
                    >
                      {isActiveStatus ? "เปิดให้จอง" : "ปิดชั่วคราว"}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {isActiveStatus
                      ? "บุคลากรสามารถเลือกเบิกอุปกรณ์นี้ขณะจองห้องประชุมได้"
                      : "ซ่อนจากรายการเบิกใช้งานชั่วคราวระหว่างตรวจซ่อม"}
                  </p>
                </div>
              </div>

              {/* Animated Pill Switch */}
              <div
                aria-hidden="true"
                className={`relative w-13 h-7 rounded-full p-1 transition-colors duration-200 shrink-0 ${
                  isActiveStatus
                    ? "bg-gradient-to-r from-emerald-500 to-teal-600 shadow-inner"
                    : "bg-amber-400/90 dark:bg-amber-600/80 shadow-inner"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-out ${
                    isActiveStatus ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </div>
            </div>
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
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-indigo-600/25 transition cursor-pointer disabled:opacity-60"
            >
              {editingEquipment ? (
                <Save className="w-4 h-4" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? "กำลังบันทึก..."
                  : editingEquipment
                    ? "บันทึกการแก้ไข"
                    : "เพิ่มอุปกรณ์"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

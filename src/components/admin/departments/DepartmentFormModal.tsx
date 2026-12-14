"use client";

import { useState, useMemo, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Building2,
  Pencil,
  Phone,
  AlertCircle,
  CheckCircle2,
  Ban,
  Save,
  Plus,
} from "lucide-react";
import type { DepartmentRecord, DepartmentFormPayload } from "./types";

interface DepartmentFormModalProps {
  isOpen: boolean;
  editingDepartment: DepartmentRecord | null;
  existingDepartments: DepartmentRecord[];
  isSubmitting: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (payload: DepartmentFormPayload, editId?: number) => Promise<void>;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function DepartmentFormModal({
  isOpen,
  editingDepartment,
  existingDepartments,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: DepartmentFormModalProps) {
  const isMounted = useIsMounted();

  const [depName, setDepName] = useState(
    () => editingDepartment?.dep_name || "",
  );
  const [depPhone, setDepPhone] = useState(
    () => editingDepartment?.dep_phone || "",
  );
  const [isActive, setIsActive] = useState<boolean>(
    () => editingDepartment?.isActive ?? true,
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

  // ตรวจสอบชื่อแผนกซ้ำแบบ Real-time
  const duplicateError = useMemo(() => {
    const cleanName = depName.trim().replace(/\s+/g, " ").toLowerCase();
    if (!cleanName) return "";

    const nameDup = existingDepartments.find(
      (d) =>
        d.dep_id !== editingDepartment?.dep_id &&
        d.dep_name.trim().replace(/\s+/g, " ").toLowerCase() === cleanName,
    );

    if (nameDup) {
      return `ชื่อแผนก "${depName.trim()}" มีอยู่ในระบบแล้ว (dep_id: ${nameDup.dep_id}) ไม่สามารถใช้ชื่อซ้ำได้`;
    }

    return "";
  }, [depName, existingDepartments, editingDepartment]);

  if (!isMounted || !isOpen) return null;

  const activeError = duplicateError || serverError;

  const handleToggleStatus = () => {
    setIsActive((prev) => !prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (duplicateError) return;

    await onSubmit(
      {
        dep_name: depName.trim(),
        dep_phone: depPhone.trim(),
        isActive,
      },
      editingDepartment?.dep_id,
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        editingDepartment
          ? `แก้ไขข้อมูลแผนก #${editingDepartment.dep_id}`
          : "เพิ่มแผนก / กลุ่มงานใหม่"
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
              {editingDepartment ? (
                <Pencil className="w-4 h-4 text-cyan-300" />
              ) : (
                <Building2 className="w-5 h-5 text-cyan-300" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold tracking-tight truncate">
                {editingDepartment
                  ? `แก้ไขข้อมูลแผนก (#${editingDepartment.dep_id})`
                  : "เพิ่มแผนก / กลุ่มงานใหม่"}
              </h2>
              <p className="text-[11px] sm:text-xs text-indigo-200/85 truncate">
                ตารางแผนก (dep_id, dep_name, dep_phone) • ห้ามตั้งชื่อแผนกซ้ำกัน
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {activeError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-200 font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{activeError}</span>
            </div>
          )}

          {/* ชื่อแผนก (dep_name) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ชื่อแผนก / กลุ่มงาน{" "}
              <span className="font-mono text-[11px] text-slate-400">
                (dep_name)
              </span>{" "}
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={depName}
              onChange={(e) => setDepName(e.target.value)}
              placeholder="เช่น กลุ่มการพยาบาล / ศูนย์เทคโนโลยีสารสนเทศ"
              required
              maxLength={255}
              className={`w-full px-4 py-2.5 rounded-2xl border bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${
                duplicateError
                  ? "border-rose-400 focus:ring-rose-500"
                  : "border-slate-200 dark:border-white/10 focus:ring-indigo-500"
              }`}
            />
          </div>

          {/* เบอร์โทรภายใน (dep_phone) */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <Phone className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
              <span>
                เบอร์โทรภายใน{" "}
                <span className="font-mono text-[11px] text-slate-400">
                  (dep_phone)
                </span>
              </span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-teal-600 dark:text-cyan-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                value={depPhone}
                onChange={(e) => setDepPhone(e.target.value)}
                placeholder="เช่น 1204 หรือ 043-791-xxx"
                maxLength={20}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm font-medium text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* สถานะการใช้งาน (Premium Interactive Toggle Switch Card) */}
          <div className="pt-0.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              สถานะการใช้งาน
            </label>

            <div
              role="switch"
              aria-checked={isActive}
              aria-label="สถานะการใช้งานแผนก"
              tabIndex={0}
              onClick={handleToggleStatus}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleToggleStatus();
                }
              }}
              className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer select-none flex items-center justify-between gap-3.5 ${
                isActive
                  ? "bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-white dark:from-emerald-950/45 dark:via-teal-950/25 dark:to-slate-900/90 border-emerald-300/90 dark:border-emerald-500/35 ring-1 ring-emerald-500/15"
                  : "bg-gradient-to-r from-rose-50/90 via-amber-50/50 to-white dark:from-rose-950/45 dark:via-slate-900 dark:to-slate-900/90 border-rose-300/90 dark:border-rose-500/35 ring-1 ring-rose-500/15"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0 transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25"
                      : "bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/25"
                  }`}
                >
                  {isActive ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Ban className="w-5 h-5" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-xs sm:text-sm font-bold transition-colors ${
                        isActive
                          ? "text-emerald-900 dark:text-emerald-200"
                          : "text-rose-900 dark:text-rose-200"
                      }`}
                    >
                      {isActive
                        ? "เปิดใช้งาน (Active)"
                        : "ปิดใช้งาน (Inactive)"}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {isActive ? "แสดงในตัวเลือก" : "ซ่อนชั่วคราว"}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {isActive
                      ? "บุคลากรสามารถเลือกแผนกนี้ตอนจองห้องประชุมได้"
                      : "ซ่อนแผนกนี้จากรายการเลือกชั่วคราวโดยไม่กระทบประวัติเดิม"}
                  </p>
                </div>
              </div>

              {/* Animated Pill Toggle */}
              <div
                aria-hidden="true"
                className={`relative w-12 h-6.5 rounded-full p-1 transition-colors duration-200 shrink-0 ${
                  isActive
                    ? "bg-gradient-to-r from-emerald-500 to-teal-600 shadow-inner"
                    : "bg-rose-400/90 dark:bg-rose-600/80 shadow-inner"
                }`}
              >
                <span
                  className={`block w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-out ${
                    isActive ? "translate-x-5.5" : "translate-x-0"
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Footer */}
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
              disabled={isSubmitting || Boolean(duplicateError)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-indigo-600/25 transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            >
              {editingDepartment ? (
                <Save className="w-4 h-4" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? "กำลังบันทึก..."
                  : editingDepartment
                    ? "บันทึกการแก้ไข"
                    : "เพิ่มแผนกใหม่"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

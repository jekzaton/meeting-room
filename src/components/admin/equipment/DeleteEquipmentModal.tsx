"use client";

import { AlertTriangle, Trash2, X } from "lucide-react";
import type { EquipmentRecord } from "./types";

interface DeleteEquipmentModalProps {
  equipment: EquipmentRecord | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export default function DeleteEquipmentModal({
  equipment,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteEquipmentModalProps) {
  if (!equipment) return null;

  const usageCount = equipment._count?.bookings ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/25 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              ยืนยันการลบอุปกรณ์?
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              คุณกำลังจะลบ{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {equipment.code} • {equipment.name}
              </strong>{" "}
              ออกจากระบบ
            </p>
            {usageCount > 0 && (
              <div className="mt-3 p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-xs text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-500/30">
                อุปกรณ์นี้มีประวัติถูกยืมอยู่ใน {usageCount} รายการจอง
                หากต้องการเก็บประวัติไว้แนะนำให้เปลี่ยนสถานะเป็น{" "}
                <strong>&ldquo;ซ่อมบำรุง / งดใช้&rdquo;</strong> แทนการลบ
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>ยกเลิก</span>
            </button>
            <button
              type="button"
              onClick={() => onConfirm(equipment.id)}
              disabled={isDeleting}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-105 shadow-lg shadow-rose-600/25 transition cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isDeleting ? "กำลังลบ..." : "ยืนยันลบอุปกรณ์"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

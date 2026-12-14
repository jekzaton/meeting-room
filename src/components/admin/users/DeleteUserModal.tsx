"use client";

import { AlertTriangle, Trash2, X } from "lucide-react";
import type { UnifiedAccountRow } from "./types";

interface DeleteUserModalProps {
  account: UnifiedAccountRow | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: (account: UnifiedAccountRow) => Promise<void>;
}

export default function DeleteUserModal({
  account,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteUserModalProps) {
  if (!account) return null;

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
              ยืนยันการลบบัญชีผู้ใช้งาน?
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              คุณกำลังจะลบบัญชี{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {account.fullName}
              </strong>{" "}
              ({account.accountTable === "ADMIN" ? "ผู้ดูแลระบบ" : "บุคลากร"})
              ออกจากระบบอย่างถาวร
            </p>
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
              onClick={() => onConfirm(account)}
              disabled={isDeleting}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-105 shadow-lg shadow-rose-600/25 transition cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isDeleting ? "กำลังลบ..." : "ยืนยันลบบัญชี"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

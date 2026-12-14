"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Trash2,
  X,
  DoorOpen,
  CalendarClock,
} from "lucide-react";
import type { ManageBookingRecord } from "./types";

interface DeleteManageBookingModalProps {
  booking: ManageBookingRecord | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function DeleteManageBookingModal({
  booking,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteManageBookingModalProps) {
  const isMounted = useIsMounted();

  useEffect(() => {
    if (!booking) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [booking, isDeleting, onClose]);

  if (!isMounted || !booking) return null;

  const start = new Date(booking.startTime);
  const end = new Date(booking.endTime);
  const dateTimeText = `${start.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })} เวลา ${start.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  })}–${end.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  })} น.`;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ยืนยันการลบรายการจอง"
      className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
      onClick={() => {
        if (!isDeleting) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-red-600 to-amber-500" />

        <div className="p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/25 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              ยืนยันการลบรายการจอง?
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              คุณกำลังจะลบรายการจองนี้ออกจากระบบอย่างถาวร ไม่สามารถกู้คืนได้
            </p>
          </div>

          {/* Summary Box */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/75 ring-1 ring-slate-200/80 dark:ring-white/10 text-left space-y-1.5 text-xs">
            <p className="font-bold text-slate-900 dark:text-white line-clamp-2">
              {booking.title}
            </p>
            <p className="text-indigo-700 dark:text-cyan-300 font-semibold flex items-center gap-1.5">
              <DoorOpen className="w-3.5 h-3.5 shrink-0" />
              <span>
                {booking.room.code} • {booking.room.name}
              </span>
            </p>
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5 shrink-0" />
              <span>{dateTimeText}</span>
            </p>
          </div>

          <div className="pt-2 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              <span>ยกเลิก</span>
            </button>

            <button
              type="button"
              onClick={() => onConfirm(booking.id)}
              disabled={isDeleting}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-105 shadow-lg shadow-rose-600/25 transition cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isDeleting ? "กำลังลบ..." : "ยืนยันลบรายการ"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

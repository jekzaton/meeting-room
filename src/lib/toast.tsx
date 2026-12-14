"use client";

import { toast, type Id } from "react-toastify";
import {
  PlusCircle,
  Pencil,
  Trash2,
  DatabaseBackup,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

interface ToastMessageOptions {
  title: string;
  description?: string;
  toastId?: Id;
}

interface CustomToastLayoutProps {
  title: string;
  description?: string;
  titleClassName: string;
  iconBgClassName: string;
  icon: React.ReactNode;
  closeToast?: () => void;
}

function CustomToastLayout({
  title,
  description,
  titleClassName,
  iconBgClassName,
  icon,
  closeToast,
}: CustomToastLayoutProps) {
  return (
    <div className="w-full flex items-start gap-3.5 p-4 pr-3.5">
      {/* 1. กล่องไอคอนฝั่งซ้าย */}
      <div
        className={`w-10 h-10 rounded-xl text-white shadow-sm flex items-center justify-center shrink-0 mt-0.5 ${iconBgClassName}`}
      >
        {icon}
      </div>

      {/* 2. ข้อความตรงกลาง */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-bold leading-snug tracking-tight ${titleClassName}`}
        >
          {title}
        </p>
        {description && (
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed break-words">
            {description}
          </p>
        )}
      </div>

      {/* 3. ปุ่มปิดมุมขวาบน */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          closeToast?.();
        }}
        aria-label="ปิดการแจ้งเตือน"
        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export const notify = {
  // 1. เพิ่มข้อมูลใหม่สำเร็จ -> โทนสีเขียวมรกต (Emerald / Teal)
  created({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-emerald-950 dark:text-emerald-200"
          iconBgClassName="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25"
          icon={<PlusCircle className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `create-${title}`,
        className:
          "!bg-gradient-to-r !from-emerald-50/95 !via-white/95 !to-teal-50/90 dark:!from-emerald-950/90 dark:!via-slate-900/95 dark:!to-teal-950/85 !border-emerald-300/90 dark:!border-emerald-500/35",
        progressClassName:
          "!bg-gradient-to-r !from-emerald-500 !via-teal-500 !to-cyan-500",
      },
    );
  },

  // 2. แก้ไขข้อมูลสำเร็จ -> โทนสีน้ำเงินคราม-ม่วง (Indigo / Violet)
  updated({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-indigo-950 dark:text-indigo-200"
          iconBgClassName="bg-gradient-to-br from-indigo-600 to-violet-600 shadow-indigo-500/25"
          icon={<Pencil className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `update-${title}`,
        className:
          "!bg-gradient-to-r !from-indigo-50/95 !via-white/95 !to-violet-50/90 dark:!from-indigo-950/90 dark:!via-slate-900/95 dark:!to-violet-950/85 !border-indigo-300/90 dark:!border-indigo-500/35",
        progressClassName:
          "!bg-gradient-to-r !from-indigo-500 !via-violet-500 !to-purple-500",
      },
    );
  },

  // 3. ลบข้อมูลสำเร็จ -> โทนสีเหลืองอำพัน-ส้ม (Amber / Orange)
  deleted({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-amber-950 dark:text-amber-200"
          iconBgClassName="bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/25"
          icon={<Trash2 className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `delete-${title}`,
        className:
          "!bg-gradient-to-r !from-amber-50/95 !via-white/95 !to-orange-50/90 dark:!from-amber-950/90 dark:!via-slate-900/95 dark:!to-orange-950/85 !border-amber-300/90 dark:!border-amber-500/35",
        progressClassName:
          "!bg-gradient-to-r !from-amber-500 !via-orange-500 !to-rose-500",
      },
    );
  },

  // 4. Resync ข้อมูลจาก Server สำเร็จ -> โทนสีฟ้าอมเขียว (Cyan / Teal)
  synced({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-teal-950 dark:text-cyan-200"
          iconBgClassName="bg-gradient-to-br from-cyan-500 to-teal-600 shadow-cyan-500/25"
          icon={<DatabaseBackup className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `sync-${title}`,
        className:
          "!bg-gradient-to-r !from-cyan-50/95 !via-white/95 !to-teal-50/90 dark:!from-cyan-950/90 dark:!via-slate-900/95 dark:!to-teal-950/85 !border-cyan-300/90 dark:!border-cyan-500/35",
        progressClassName:
          "!bg-gradient-to-r !from-cyan-500 !via-teal-500 !to-emerald-500",
      },
    );
  },

  // 5. อนุมัติรายการสำเร็จ -> โทนสีเขียวมรกต (Emerald / Teal)
  approved({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-emerald-950 dark:text-emerald-200"
          iconBgClassName="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25"
          icon={<CheckCircle2 className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `approve-${title}`,
        className:
          "!bg-gradient-to-r !from-emerald-50/95 !via-white/95 !to-teal-50/90 dark:!from-emerald-950/90 dark:!via-slate-900/95 dark:!to-teal-950/85 !border-emerald-300/90 dark:!border-emerald-500/35",
        progressClassName:
          "!bg-gradient-to-r !from-emerald-500 !via-teal-500 !to-cyan-500",
      },
    );
  },

  // 6. ไม่อนุมัติ / ปฏิเสธรายการ -> โทนสีแดงกุหลาบ (Rose / Red)
  rejected({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-rose-950 dark:text-rose-200"
          iconBgClassName="bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/25"
          icon={<XCircle className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `reject-${title}`,
        className:
          "!bg-gradient-to-r !from-rose-50/95 !via-white/95 !to-red-50/90 dark:!from-rose-950/90 dark:!via-slate-900/95 dark:!to-red-950/85 !border-rose-300/90 dark:!border-rose-500/40",
        progressClassName: "!bg-gradient-to-r !from-rose-500 !to-red-600",
      },
    );
  },

  // 7. สำเร็จทั่วไป
  success({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-emerald-950 dark:text-emerald-200"
          iconBgClassName="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25"
          icon={<CheckCircle2 className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `success-${title}`,
        className:
          "!bg-white/95 dark:!bg-slate-900/95 !border-emerald-300/80 dark:!border-emerald-500/30",
        progressClassName:
          "!bg-gradient-to-r !from-emerald-500 !via-teal-500 !to-cyan-500",
      },
    );
  },

  // 8. ข้อผิดพลาด -> โทนสีแดงกุหลาบ (Rose / Red)
  error({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-rose-950 dark:text-rose-200"
          iconBgClassName="bg-gradient-to-br from-rose-600 to-red-600 shadow-rose-500/25"
          icon={<AlertCircle className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `error-${title}`,
        autoClose: 4500,
        className:
          "!bg-gradient-to-r !from-rose-50/95 !via-white/95 !to-red-50/90 dark:!from-rose-950/90 dark:!via-slate-900/95 dark:!to-red-950/85 !border-rose-300/90 dark:!border-rose-500/40",
        progressClassName: "!bg-gradient-to-r !from-rose-500 !to-red-600",
      },
    );
  },

  warning({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-amber-950 dark:text-amber-200"
          iconBgClassName="bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25"
          icon={<AlertTriangle className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `warn-${title}`,
        className:
          "!bg-white/95 dark:!bg-slate-900/95 !border-amber-300/80 dark:!border-amber-500/30",
        progressClassName: "!bg-gradient-to-r !from-amber-500 !to-orange-500",
      },
    );
  },

  info({ title, description, toastId }: ToastMessageOptions) {
    return toast(
      ({ closeToast }) => (
        <CustomToastLayout
          title={title}
          description={description}
          titleClassName="text-slate-900 dark:text-cyan-200"
          iconBgClassName="bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-indigo-500/25"
          icon={<Info className="w-5 h-5" />}
          closeToast={closeToast}
        />
      ),
      {
        toastId: toastId || `info-${title}`,
        className:
          "!bg-white/95 dark:!bg-slate-900/95 !border-indigo-300/80 dark:!border-indigo-500/30",
        progressClassName:
          "!bg-gradient-to-r !from-indigo-500 !via-violet-500 !to-cyan-500",
      },
    );
  },
};

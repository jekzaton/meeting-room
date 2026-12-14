"use client";

import {
  Eye,
  Download,
  Pencil,
  Trash2,
  UserCheck,
  ShieldCheck,
  FileText,
  Clock,
  EyeOff,
} from "lucide-react";
import {
  type MeetingGuideRecord,
  resolveGuidePdfHref,
  formatFileSize,
} from "./types";

interface GuideCardProps {
  guide: MeetingGuideRecord;
  isAdmin: boolean;
  onPreview: (guide: MeetingGuideRecord) => void;
  onEdit: (guide: MeetingGuideRecord) => void;
  onDelete: (guide: MeetingGuideRecord) => void;
}

export default function GuideCard({
  guide,
  isAdmin,
  onPreview,
  onEdit,
  onDelete,
}: GuideCardProps) {
  const isUserGuide = guide.targetRole === "USER";
  const pdfHref = resolveGuidePdfHref(guide.pdfUrl);
  const sizeLabel = formatFileSize(guide.fileSize);

  return (
    <article
      className={`group rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 ${
        guide.isActive
          ? "ring-slate-900/5 dark:ring-white/10 hover:ring-indigo-400/50"
          : "ring-amber-300/80 dark:ring-amber-500/35 opacity-80"
      }`}
    >
      {/* Top Role Gradient Bar */}
      <div
        className={`h-1.5 w-full bg-gradient-to-r ${
          isUserGuide
            ? "from-sky-500 via-blue-600 to-cyan-500"
            : "from-indigo-600 via-violet-600 to-purple-600"
        }`}
      />

      <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          {/* Role Badge + Version + Status */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {isUserGuide ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-200/90 dark:ring-sky-500/30">
                <UserCheck className="w-3.5 h-3.5" />
                <span>คู่มือผู้ใช้งาน (User)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-1 ring-violet-200/90 dark:ring-violet-500/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>คู่มือผู้ดูแล (Admin)</span>
              </span>
            )}

            <div className="flex items-center gap-1.5">
              {!guide.isActive && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                  <EyeOff className="w-3 h-3" />
                  <span>ซ่อนอยู่</span>
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-cyan-300">
                {guide.version}
              </span>
            </div>
          </div>

          {/* Document Icon + Title */}
          <div className="flex items-start gap-3.5 pt-1">
            <div
              className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 text-white shadow-md bg-gradient-to-br ${
                isUserGuide
                  ? "from-sky-500 to-blue-600 shadow-sky-500/20"
                  : "from-indigo-600 to-violet-600 shadow-indigo-500/20"
              }`}
            >
              <FileText className="w-5 h-5" />
              <span className="text-[8px] font-extrabold tracking-wider mt-0.5">
                PDF
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-indigo-700 dark:group-hover:text-cyan-300 transition-colors">
                {guide.title}
              </h3>
              <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  อัปเดต{" "}
                  {new Date(guide.updatedAt).toLocaleDateString("th-TH", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                {sizeLabel && <span>• {sizeLabel}</span>}
              </p>
            </div>
          </div>

          {/* Description */}
          {guide.description && (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
              {guide.description}
            </p>
          )}
        </div>

        {/* Action Footer */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/10 space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPreview(guide)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-md shadow-indigo-500/20 transition cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Preview คู่มือ PDF</span>
            </button>

            <a
              href={pdfHref}
              download={guide.fileName || `${guide.title}.pdf`}
              title="ดาวน์โหลดไฟล์ PDF"
              aria-label="ดาวน์โหลดไฟล์ PDF"
              className="p-2.5 rounded-2xl text-slate-600 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300 ring-1 ring-slate-200/80 dark:ring-white/10 transition"
            >
              <Download className="w-4 h-4" />
            </a>
          </div>

          {/* Admin CRUD Controls */}
          {isAdmin && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onEdit(guide)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[11px] font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50/90 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>แก้ไขคู่มือ</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete(guide)}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 ring-1 ring-rose-200/80 dark:ring-rose-500/30 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบ</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

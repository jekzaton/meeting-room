"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Download,
  ExternalLink,
  FileText,
  UserCheck,
  ShieldCheck,
} from "lucide-react";
import {
  type MeetingGuideRecord,
  resolveGuidePdfHref,
  formatFileSize,
} from "./types";

interface PdfPreviewModalProps {
  guide: MeetingGuideRecord | null;
  onClose: () => void;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function PdfPreviewModal({
  guide,
  onClose,
}: PdfPreviewModalProps) {
  const isMounted = useIsMounted();

  useEffect(() => {
    if (!guide) return;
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
  }, [guide, onClose]);

  if (!isMounted || !guide) return null;

  const pdfHref = resolveGuidePdfHref(guide.pdfUrl);
  const isUserGuide = guide.targetRole === "USER";
  const sizeText = formatFileSize(guide.fileSize);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`ตัวอย่างเอกสาร PDF: ${guide.title}`}
      className="fixed inset-0 z-[9999] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[92dvh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-[0_32px_80px_-15px_rgba(0,0,0,0.75)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 shrink-0" />

        {/* Header Toolbar */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#090D16] via-[#1E1B4B] to-[#0F2942] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {isUserGuide ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/35">
                  <UserCheck className="w-3 h-3" />
                  <span>คู่มือผู้ใช้งาน (User)</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/35">
                  <ShieldCheck className="w-3 h-3" />
                  <span>คู่มือผู้ดูแลระบบ (Admin)</span>
                </span>
              )}

              <span className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-white/10 text-cyan-200">
                {guide.version}
              </span>

              {sizeText && (
                <span className="text-[11px] text-indigo-200/80">
                  ({sizeText})
                </span>
              )}
            </div>

            <h3 className="text-sm sm:text-base font-bold truncate flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="truncate">{guide.title}</span>
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white ring-1 ring-white/15 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-cyan-300" />
              <span className="hidden md:inline">เปิดแท็บใหม่</span>
            </a>

            <a
              href={pdfHref}
              download={guide.fileName || `${guide.title}.pdf`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>ดาวน์โหลด PDF</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่างตัวอย่าง PDF"
              className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/80 text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer */}
        <div className="flex-1 bg-slate-800 relative">
          <iframe
            src={`${pdfHref}#toolbar=1&navpanes=0&view=FitH`}
            title={guide.title}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

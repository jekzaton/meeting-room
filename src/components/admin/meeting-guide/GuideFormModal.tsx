"use client";

import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Save,
  UploadCloud,
  FileText,
  UserCheck,
  ShieldCheck,
  Trash2,
  Link2,
  Hash,
  Tag,
} from "lucide-react";
import { apiClient } from "@/lib/axios";
import {
  type GuideTargetRoleType,
  type MeetingGuideFormPayload,
  type MeetingGuideRecord,
  formatFileSize,
} from "./types";

interface GuideFormModalProps {
  isOpen: boolean;
  editingGuide: MeetingGuideRecord | null;
  defaultRole?: GuideTargetRoleType;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (
    payload: MeetingGuideFormPayload,
    editId?: string,
  ) => Promise<void>;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function GuideFormModal({
  isOpen,
  editingGuide,
  defaultRole = "USER",
  isSubmitting,
  onClose,
  onSubmit,
}: GuideFormModalProps) {
  const isMounted = useIsMounted();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(editingGuide?.title || "");
  const [description, setDescription] = useState(
    editingGuide?.description || "",
  );
  const [targetRole, setTargetRole] = useState<GuideTargetRoleType>(
    editingGuide?.targetRole || defaultRole,
  );
  const [version, setVersion] = useState(editingGuide?.version || "v1.0");
  const [sortOrder, setSortOrder] = useState<number>(
    editingGuide?.sortOrder ?? 1,
  );
  const [isActive, setIsActive] = useState<boolean>(
    editingGuide?.isActive ?? true,
  );

  const [sourceMode, setSourceMode] = useState<"UPLOAD" | "URL">(
    editingGuide?.pdfUrl?.startsWith("http") ? "URL" : "UPLOAD",
  );
  const [pdfUrl, setPdfUrl] = useState(editingGuide?.pdfUrl || "");
  const [fileName, setFileName] = useState<string | null>(
    editingGuide?.fileName || null,
  );
  const [fileSize, setFileSize] = useState<number | null>(
    editingGuide?.fileSize ?? null,
  );
  const [newlyUploadedPdfUrl, setNewlyUploadedPdfUrl] = useState<string | null>(
    null,
  );

  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isMounted || !isOpen) return null;

  const handleFileSelected = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    setErrorMsg("");
    setIsUploading(true);
    try {
      // หากอัปโหลดไฟล์ใหม่ซ้ำในรอบเดียวกัน ให้ลบไฟล์ชั่วคราวก่อนหน้า
      if (newlyUploadedPdfUrl) {
        await apiClient
          .delete("/guides/upload", { data: { pdfUrl: newlyUploadedPdfUrl } })
          .catch(() => {});
      }

      const formData = new FormData();
      formData.append("file", file);

      const { data } = await apiClient.post<{
        pdfUrl: string;
        fileName: string;
        fileSize: number;
      }>("/guides/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      setPdfUrl(data.pdfUrl);
      setFileName(data.fileName);
      setFileSize(data.fileSize);
      setNewlyUploadedPdfUrl(data.pdfUrl);

      if (!title.trim()) {
        setTitle(file.name.replace(/\.pdf$/i, ""));
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "ไม่สามารถอัปโหลดไฟล์ PDF ได้",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCancel = async () => {
    if (newlyUploadedPdfUrl) {
      await apiClient
        .delete("/guides/upload", { data: { pdfUrl: newlyUploadedPdfUrl } })
        .catch(() => {});
    }
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (title.trim().length < 2) {
      setErrorMsg("กรุณาระบุชื่อหัวข้อคู่มืออย่างน้อย 2 ตัวอักษร");
      return;
    }
    if (!pdfUrl.trim()) {
      setErrorMsg("กรุณาอัปโหลดไฟล์เอกสาร PDF หรือระบุลิงก์เอกสาร");
      return;
    }

    await onSubmit(
      {
        title: title.trim(),
        description: description.trim() || null,
        targetRole,
        version: version.trim() || "v1.0",
        pdfUrl: pdfUrl.trim(),
        fileName: sourceMode === "UPLOAD" ? fileName : null,
        fileSize: sourceMode === "UPLOAD" ? fileSize : null,
        sortOrder,
        isActive,
      },
      editingGuide?.id,
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        editingGuide ? "แก้ไขคู่มือการใช้งาน" : "เพิ่มคู่มือการใช้งานใหม่"
      }
      className="fixed inset-0 z-[9990] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={handleCancel}
    >
      <div
        className="w-full max-w-xl max-h-[92dvh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 shrink-0" />

        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#090D16] via-[#1E1B4B] to-[#0F2942] text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-cyan-200 mb-1">
              <FileText className="w-3.5 h-3.5" /> Meeting Room Documentation
            </span>
            <h2 className="text-base sm:text-lg font-bold">
              {editingGuide
                ? "แก้ไขคู่มือการใช้งานห้องประชุม"
                : "เพิ่มคู่มือการใช้งาน (PDF) ใหม่"}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting || isUploading}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/25 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 overflow-y-auto space-y-4 text-xs"
        >
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-200 font-semibold">
              {errorMsg}
            </div>
          )}

          {/* เลือกหมวดหมู่คู่มือ: ผู้ใช้งานทั่วไป (USER) vs ผู้ดูแลระบบ (ADMIN) */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-2">
              กลุ่มผู้ใช้งานเป้าหมาย <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTargetRole("USER")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  targetRole === "USER"
                    ? "border-sky-500 bg-sky-50/80 dark:bg-sky-950/40 ring-2 ring-sky-500/25"
                    : "border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800"
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    คู่มือผู้ใช้งาน (User)
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    ขั้นตอนการจองห้องประชุมสำหรับบุคลากร
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTargetRole("ADMIN")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  targetRole === "ADMIN"
                    ? "border-violet-500 bg-violet-50/80 dark:bg-violet-950/40 ring-2 ring-violet-500/25"
                    : "border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800"
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    คู่มือผู้ดูแล (Admin)
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    การอนุมัติ ตั้งค่าห้อง อุปกรณ์ และ LINE
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* ชื่อหัวข้อคู่มือ */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ชื่อหัวข้อคู่มือ <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น คู่มือขั้นตอนการจองห้องประชุมออนไลน์สำหรับบุคลากร"
              required
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* คำอธิบายย่อ */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              รายละเอียดเนื้อหาโดยย่อ
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="อธิบายขอบเขตเนื้อหาภายในเอกสารคู่มือฉบับนี้..."
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* เวอร์ชัน + ลำดับการแสดงผล */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <Tag className="w-3.5 h-3.5 text-indigo-500" />
                <span>เวอร์ชันเอกสาร</span>
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="เช่น v1.0"
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-mono font-bold text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <Hash className="w-3.5 h-3.5 text-teal-500" />
                <span>ลำดับการแสดงผล</span>
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-bold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {/* อัปโหลดไฟล์ PDF หรือ ระบุ URL */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                ไฟล์เอกสารคู่มือ (PDF) <span className="text-rose-500">*</span>
              </label>

              <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSourceMode("UPLOAD")}
                  className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                    sourceMode === "UPLOAD"
                      ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-cyan-300 shadow-2xs"
                      : "text-slate-500"
                  }`}
                >
                  อัปโหลด PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSourceMode("URL")}
                  className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                    sourceMode === "URL"
                      ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-cyan-300 shadow-2xs"
                      : "text-slate-500"
                  }`}
                >
                  ลิงก์ URL
                </button>
              </div>
            </div>

            {sourceMode === "UPLOAD" ? (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => handleFileSelected(e.target.files)}
                  className="hidden"
                />

                {pdfUrl && pdfUrl.startsWith("/uploads/guides/") ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/35 ring-1 ring-emerald-300/80 dark:ring-emerald-500/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                        PDF
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white truncate">
                          {fileName || "เอกสารคู่มือ.pdf"}
                        </p>
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                          พร้อมใช้งาน{" "}
                          {fileSize ? `• ขนาด ${formatFileSize(fileSize)}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-white dark:bg-slate-800 text-indigo-700 dark:text-cyan-300 ring-1 ring-slate-200 dark:ring-white/10 hover:bg-slate-50 cursor-pointer"
                      >
                        เปลี่ยนไฟล์
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPdfUrl("");
                          setFileName(null);
                          setFileSize(null);
                        }}
                        className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-500/20 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full p-5 rounded-2xl border-2 border-dashed border-indigo-300/80 dark:border-indigo-500/35 bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50/80 dark:hover:bg-indigo-950/35 transition flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UploadCloud className="w-7 h-7 text-indigo-600 dark:text-cyan-400" />
                    <span className="font-bold text-slate-800 dark:text-white">
                      {isUploading
                        ? "กำลังอัปโหลดไฟล์ PDF..."
                        : "คลิกเพื่อเลือกไฟล์ PDF คู่มือการใช้งาน"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      รองรับไฟล์นามสกุล .pdf ขนาดสูงสุด 25MB
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="relative">
                <Link2 className="w-4 h-4 text-indigo-500 absolute left-3.5 top-2.5" />
                <input
                  type="url"
                  value={pdfUrl}
                  onChange={(e) => setPdfUrl(e.target.value)}
                  placeholder="https://example.com/manual.pdf"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          {/* สถานะเปิดแสดงผล */}
          <label className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/75 ring-1 ring-slate-200/80 dark:ring-white/10 flex items-center justify-between cursor-pointer select-none">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                เผยแพร่คู่มือฉบับนี้
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                แสดงให้ผู้ใช้งานเปิดอ่านและดาวน์โหลดได้ทันที
              </p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
            />
          </label>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting || isUploading}
              className="px-4 py-2.5 rounded-2xl font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              ยกเลิก
            </button>

            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-indigo-600/25 transition cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>
                {isSubmitting ? "กำลังบันทึก..." : "บันทึกคู่มือการใช้งาน"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

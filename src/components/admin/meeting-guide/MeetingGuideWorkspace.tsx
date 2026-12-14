"use client";

import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  BookOpenCheck,
  Plus,
  Search,
  UserCheck,
  ShieldCheck,
  Layers,
  Sparkles,
  FileText,
  AlertTriangle,
  Trash2,
  X,
  Wand2,
} from "lucide-react";
import { apiClient } from "@/lib/axios";
import { notify } from "@/lib/toast";
import GuideCard from "./GuideCard";
import GuideFormModal from "./GuideFormModal";
import PdfPreviewModal from "./PdfPreviewModal";
import type {
  GuideRoleTab,
  MeetingGuideFormPayload,
  MeetingGuideRecord,
} from "./types";

export interface MeetingGuideWorkspaceProps {
  initialGuides: MeetingGuideRecord[];
  isAdmin: boolean;
}

export default function MeetingGuideWorkspace({
  initialGuides,
  isAdmin,
}: MeetingGuideWorkspaceProps) {
  const [guides, setGuides] = useState<MeetingGuideRecord[]>(initialGuides);
  const [activeTab, setActiveTab] = useState<GuideRoleTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal States
  const [previewGuide, setPreviewGuide] = useState<MeetingGuideRecord | null>(
    null,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingGuide, setEditingGuide] = useState<MeetingGuideRecord | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingGuide, setDeletingGuide] = useState<MeetingGuideRecord | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    if (!deletingGuide) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) setDeletingGuide(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [deletingGuide, isDeleting]);

  const counts = useMemo(() => {
    let userCount = 0;
    let adminCount = 0;
    guides.forEach((g) => {
      if (g.targetRole === "USER") userCount++;
      else adminCount++;
    });
    return {
      all: guides.length,
      user: userCount,
      admin: adminCount,
    };
  }, [guides]);

  const filteredGuides = useMemo(() => {
    return guides.filter((g) => {
      if (activeTab !== "ALL" && g.targetRole !== activeTab) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = g.title.toLowerCase().includes(q);
        const matchDesc = (g.description || "").toLowerCase().includes(q);
        const matchVer = g.version.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchVer) return false;
      }
      return true;
    });
  }, [guides, activeTab, searchQuery]);

  const userGuides = useMemo(
    () => filteredGuides.filter((g) => g.targetRole === "USER"),
    [filteredGuides],
  );
  const adminGuides = useMemo(
    () => filteredGuides.filter((g) => g.targetRole === "ADMIN"),
    [filteredGuides],
  );

  // เพิ่ม หรือ แก้ไขคู่มือ
  const handleSaveGuide = async (
    payload: MeetingGuideFormPayload,
    editId?: string,
  ) => {
    try {
      setIsSubmitting(true);
      if (editId) {
        const { data } = await apiClient.patch<MeetingGuideRecord>(
          `/guides/${editId}`,
          payload,
        );
        setGuides((prev) =>
          prev
            .map((g) => (g.id === editId ? data : g))
            .sort((a, b) => a.sortOrder - b.sortOrder),
        );
        notify.updated({
          title: "แก้ไขคู่มือการใช้งานแล้ว",
          description: `อัปเดตเอกสาร "${data.title}" เรียบร้อยแล้ว`,
        });
      } else {
        const { data } = await apiClient.post<MeetingGuideRecord>(
          "/guides",
          payload,
        );
        setGuides((prev) =>
          [...prev, data].sort((a, b) => a.sortOrder - b.sortOrder),
        );
        notify.created({
          title: "เพิ่มคู่มือการใช้งานใหม่แล้ว",
          description: `บันทึกเอกสาร "${data.title}" เรียบร้อยแล้ว`,
        });
      }

      setFormOpen(false);
      setEditingGuide(null);
    } catch (err) {
      notify.error({
        title: "บันทึกคู่มือไม่สำเร็จ",
        description:
          err instanceof Error
            ? err.message
            : "เกิดข้อผิดพลาดในการบันทึกข้อมูล",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ลบคู่มือ
  const handleConfirmDelete = async () => {
    if (!deletingGuide) return;
    try {
      setIsDeleting(true);
      await apiClient.delete(`/guides/${deletingGuide.id}`);
      const deletedTitle = deletingGuide.title;

      setGuides((prev) => prev.filter((g) => g.id !== deletingGuide.id));
      setDeletingGuide(null);

      notify.deleted({
        title: "ลบคู่มือการใช้งานแล้ว",
        description: `ลบเอกสาร "${deletedTitle}" ออกจากระบบเรียบร้อยแล้ว`,
      });
    } catch (err) {
      notify.error({
        title: "ลบคู่มือไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการลบข้อมูล",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // สร้างคู่มือ PDF มาตรฐานเริ่มต้น (User + Admin) อัตโนมัติ
  const handleGenerateDefaultGuides = async () => {
    try {
      setIsSeeding(true);
      const { data } =
        await apiClient.post<MeetingGuideRecord[]>("/guides/seed");
      setGuides(data);
      notify.created({
        title: "สร้างคู่มือมาตรฐาน (PDF) เรียบร้อยแล้ว",
        description:
          "สร้างคู่มือสำหรับผู้ใช้งาน (User) และผู้ดูแลระบบ (Admin) พร้อมเปิด Preview แล้ว",
      });
    } catch (err) {
      notify.error({
        title: "สร้างคู่มือไม่สำเร็จ",
        description:
          err instanceof Error
            ? err.message
            : "เกิดข้อผิดพลาดในการสร้างไฟล์ PDF",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Executive Hero Header + Summary Strip */}
      <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>Smart Meeting Room • Documentation Center</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent flex items-center gap-2.5">
              <BookOpenCheck className="w-6 h-6 text-cyan-300 shrink-0" />
              <span>คู่มือการใช้งานระบบจองห้องประชุม</span>
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200/85 mt-1">
              รวมเอกสารคู่มือ PDF แยกตามบทบาทผู้ใช้งาน (User) และผู้ดูแลระบบ
              (Admin) สามารถเปิด Preview อ่านและดาวน์โหลดได้ทันที
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={isSeeding}
                onClick={handleGenerateDefaultGuides}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-cyan-100 bg-white/10 hover:bg-white/20 ring-1 ring-white/20 backdrop-blur-md transition cursor-pointer disabled:opacity-50"
              >
                <Wand2
                  className={`w-4 h-4 text-cyan-300 ${isSeeding ? "animate-spin" : ""}`}
                />
                <span>
                  {isSeeding ? "กำลังสร้าง PDF..." : "สร้างคู่มือมาตรฐาน (PDF)"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingGuide(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 hover:brightness-110 shadow-lg shadow-indigo-950/40 ring-1 ring-white/25 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มคู่มือ PDF ใหม่</span>
              </button>
            </div>
          )}
        </div>

        {/* Mini Glass Stats Bar */}
        <div className="relative z-10 grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/7 ring-1 ring-white/10 flex items-center justify-between">
            <span className="text-xs text-indigo-200">เอกสารทั้งหมด</span>
            <span className="text-base font-bold text-white tabular-nums">
              {counts.all}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-2xl bg-sky-500/15 ring-1 ring-sky-400/25 flex items-center justify-between">
            <span className="text-xs text-sky-200">คู่มือผู้ใช้งาน (User)</span>
            <span className="text-base font-bold text-sky-200 tabular-nums">
              {counts.user}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-2xl bg-violet-500/15 ring-1 ring-violet-400/25 flex items-center justify-between">
            <span className="text-xs text-violet-200">
              คู่มือผู้ดูแล (Admin)
            </span>
            <span className="text-base font-bold text-violet-200 tabular-nums">
              {counts.admin}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Filter Tabs (ทั้งหมด / คู่มือ User / คู่มือ Admin) & Search Bar */}
      <section className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_12px_35px_-15px_rgba(15,23,42,0.07)] dark:shadow-[0_16px_40px_-15px_rgba(0,0,0,0.5)] flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 ring-1 ring-slate-200/70 dark:ring-white/10">
          <button
            type="button"
            onClick={() => setActiveTab("ALL")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "ALL"
                ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>ทั้งหมด ({counts.all})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("USER")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "USER"
                ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>คู่มือผู้ใช้งาน User ({counts.user})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ADMIN")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "ADMIN"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>คู่มือผู้ดูแล Admin ({counts.admin})</span>
          </button>
        </div>

        {/* ช่องค้นหาคู่มือ */}
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-indigo-500 dark:text-cyan-400 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อคู่มือ, เวอร์ชัน..."
            className="w-full pl-10 pr-8 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="ล้างคำค้นหา"
              className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* 3. รายการคู่มือแบ่งตามหมวดหมู่ (User & Admin) */}
      {filteredGuides.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-dashed border-slate-200 dark:border-white/15 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-500 dark:text-cyan-400 flex items-center justify-center mx-auto">
            <FileText className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">
              ยังไม่มีเอกสารคู่มือในหมวดหมู่นี้
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              {isAdmin
                ? "คุณสามารถกดสร้างคู่มือ PDF มาตรฐานอัตโนมัติ (สำหรับ User และ Admin) หรืออัปโหลดไฟล์ PDF ของคุณเองได้ทันที"
                : "กรุณารอผู้ดูแลระบบอัปโหลดเอกสารคู่มือการใช้งาน"}
            </p>
          </div>

          {isAdmin && (
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={isSeeding}
                onClick={handleGenerateDefaultGuides}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:brightness-110 shadow-md shadow-emerald-600/20 transition cursor-pointer disabled:opacity-50"
              >
                <Wand2
                  className={`w-4 h-4 ${isSeeding ? "animate-spin" : ""}`}
                />
                <span>
                  {isSeeding
                    ? "กำลังสร้างไฟล์คู่มือ PDF..."
                    : "สร้างคู่มือมาตรฐาน (User & Admin PDF) ทันที"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingGuide(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200 dark:ring-indigo-500/30 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>อัปโหลด PDF เอง</span>
              </button>
            </div>
          )}
        </div>
      ) : activeTab === "ALL" ? (
        <div className="space-y-8">
          {/* หมวดที่ 1: คู่มือการจองห้องประชุมสำหรับผู้ใช้งาน (User) */}
          {userGuides.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-md shadow-sky-500/20 shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      คู่มือการจองห้องประชุมสำหรับผู้ใช้งาน (User Guide)
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      ขั้นตอนการตรวจสอบห้องว่าง การจองห้องประชุม
                      และการขอเบิกอุปกรณ์
                    </p>
                  </div>
                </div>

                <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-1 ring-sky-200/80 dark:ring-sky-500/30">
                  {userGuides.length} ฉบับ
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {userGuides.map((guide) => (
                  <GuideCard
                    key={guide.id}
                    guide={guide}
                    isAdmin={isAdmin}
                    onPreview={(g) => setPreviewGuide(g)}
                    onEdit={(g) => {
                      setEditingGuide(g);
                      setFormOpen(true);
                    }}
                    onDelete={(g) => setDeletingGuide(g)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* หมวดที่ 2: คู่มือการจัดการระบบสำหรับผู้ดูแลระบบ (Admin) */}
          {adminGuides.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      คู่มือการจัดการระบบสำหรับผู้ดูแลระบบ (Admin Guide)
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      การอนุมัติรายการจอง การตั้งค่าห้องประชุม อุปกรณ์ บุคลากร
                      และการแจ้งเตือน LINE
                    </p>
                  </div>
                </div>

                <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-1 ring-violet-200/80 dark:ring-violet-500/30">
                  {adminGuides.length} ฉบับ
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {adminGuides.map((guide) => (
                  <GuideCard
                    key={guide.id}
                    guide={guide}
                    isAdmin={isAdmin}
                    onPreview={(g) => setPreviewGuide(g)}
                    onEdit={(g) => {
                      setEditingGuide(g);
                      setFormOpen(true);
                    }}
                    onDelete={(g) => setDeletingGuide(g)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredGuides.map((guide) => (
            <GuideCard
              key={guide.id}
              guide={guide}
              isAdmin={isAdmin}
              onPreview={(g) => setPreviewGuide(g)}
              onEdit={(g) => {
                setEditingGuide(g);
                setFormOpen(true);
              }}
              onDelete={(g) => setDeletingGuide(g)}
            />
          ))}
        </div>
      )}

      {/* 4. PDF Preview Modal */}
      <PdfPreviewModal
        guide={previewGuide}
        onClose={() => setPreviewGuide(null)}
      />

      {/* 5. Create / Edit Guide Modal (Admin Only) */}
      {isAdmin && (
        <GuideFormModal
          key={
            editingGuide
              ? `edit-guide-${editingGuide.id}`
              : `new-guide-${formOpen}`
          }
          isOpen={formOpen}
          editingGuide={editingGuide}
          defaultRole={activeTab === "ADMIN" ? "ADMIN" : "USER"}
          isSubmitting={isSubmitting}
          onClose={() => {
            setFormOpen(false);
            setEditingGuide(null);
          }}
          onSubmit={handleSaveGuide}
        />
      )}

      {/* 6. Delete Confirmation Modal (Admin Only) */}
      {isAdmin &&
        deletingGuide &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="ยืนยันการลบคู่มือการใช้งาน"
            className="fixed inset-0 z-[9995] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => {
              if (!isDeleting) setDeletingGuide(null);
            }}
          >
            <div
              className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 to-red-600" />
              <div className="p-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    ยืนยันการลบคู่มือการใช้งาน?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    คุณกำลังจะลบคู่มือ{" "}
                    <strong className="text-slate-800 dark:text-slate-200">
                      &ldquo;{deletingGuide.title}&rdquo;
                    </strong>{" "}
                    และไฟล์ PDF ออกจากระบบอย่างถาวร
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeletingGuide(null)}
                    disabled={isDeleting}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>ยกเลิก</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={isDeleting}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-105 shadow-lg shadow-rose-600/25 transition cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{isDeleting ? "กำลังลบ..." : "ยืนยันลบ"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Building2,
  Briefcase,
  Layers,
  Plus,
  RefreshCw,
  DatabaseBackup,
  Search,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Trash2,
  X,
} from "lucide-react";
import type {
  OrgMasterRecord,
  OrgMasterFormPayload,
  OrgResourceType,
  PositionTypeOption,
} from "./types";
import OrgMasterTable from "./OrgMasterTable";
import OrgMasterFormModal from "./OrgMasterFormModal";
import PersonDbResyncModal from "@/components/admin/common/PersonDbResyncModal";

const RESOURCE_META: Record<
  OrgResourceType,
  {
    badge: string;
    title: string;
    subtitle: string;
    singular: string;
    sourceTable: string;
    codePlaceholder: string;
    namePlaceholder: string;
  }
> = {
  departments: {
    badge: "Organization Departments",
    title: "จัดการแผนก / กลุ่มงาน",
    subtitle: "ซิงค์และจัดการข้อมูลจากตาราง tbl_department (172.16.101.34)",
    singular: "แผนก",
    sourceTable: "tbl_department",
    codePlaceholder: "เช่น DEPT-001",
    namePlaceholder: "เช่น กลุ่มการพยาบาล / ศูนย์เทคโนโลยีสารสนเทศ",
  },
  positions: {
    badge: "Staff Positions",
    title: "จัดการตำแหน่งบุคลากร",
    subtitle: "ซิงค์และจัดการข้อมูลจากตาราง tbl_position (172.16.101.34)",
    singular: "ตำแหน่ง",
    sourceTable: "tbl_position",
    codePlaceholder: "เช่น POS-001",
    namePlaceholder: "เช่น นายแพทย์ชำนาญการ / พยาบาลวิชาชีพ",
  },
  "position-types": {
    badge: "Position Classifications",
    title: "จัดการประเภทตำแหน่ง",
    subtitle: "ซิงค์และจัดการข้อมูลจากตาราง position_type (172.16.101.34)",
    singular: "ประเภทตำแหน่ง",
    sourceTable: "position_type",
    codePlaceholder: "เช่น TYPE-01",
    namePlaceholder: "เช่น ข้าราชการ / พนักงานกระทรวงสาธารณสุข (พกส.)",
  },
};

export interface OrgMasterWorkspaceProps {
  resource: OrgResourceType;
  initialItems: OrgMasterRecord[];
  positionTypes?: PositionTypeOption[];
}

export default function OrgMasterWorkspace({
  resource,
  initialItems,
  positionTypes = [],
}: OrgMasterWorkspaceProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  const meta = RESOURCE_META[resource];

  const [items, setItems] = useState<OrgMasterRecord[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<"ALL" | "ACTIVE" | "INACTIVE">(
    "ALL",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OrgMasterRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [resyncOpen, setResyncOpen] = useState(false);

  const [deletingItem, setDeletingItem] = useState<OrgMasterRecord | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const fetchLatest = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const res = await fetch(`${basePath}/api/org/${resource}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data: OrgMasterRecord[] = await res.json();
        setItems(data);
      }
    } catch {
      showToast("error", "ไม่สามารถรีเฟรชข้อมูลได้");
    } finally {
      setIsRefreshing(false);
    }
  }, [basePath, resource]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (statusTab === "ACTIVE" && !item.isActive) return false;
      if (statusTab === "INACTIVE" && item.isActive) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = item.code.toLowerCase().includes(q);
        const matchName = item.name.toLowerCase().includes(q);
        const matchDesc = (item.description || "").toLowerCase().includes(q);
        if (!matchCode && !matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [items, statusTab, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, safePage, pageSize]);

  const activeCount = useMemo(
    () => items.filter((i) => i.isActive).length,
    [items],
  );

  const HeaderIcon =
    resource === "departments"
      ? Building2
      : resource === "positions"
        ? Briefcase
        : Layers;

  const handleToggleStatus = async (row: OrgMasterRecord) => {
    try {
      setProcessingId(row.id);
      const res = await fetch(`${basePath}/api/org/${resource}/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !row.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "เปลี่ยนสถานะไม่สำเร็จ");

      setItems((prev) => prev.map((i) => (i.id === row.id ? data : i)));
      showToast("success", "อัปเดตสถานะเรียบร้อยแล้ว");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเปลี่ยนสถานะ",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleSubmitForm = async (
    payload: OrgMasterFormPayload,
    editId?: string,
  ) => {
    try {
      setIsSubmitting(true);
      setFormError("");
      const url = editId
        ? `${basePath}/api/org/${resource}/${editId}`
        : `${basePath}/api/org/${resource}`;
      const method = editId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data?.error || "ไม่สามารถบันทึกข้อมูลได้");
        return;
      }

      if (editId) {
        setItems((prev) => prev.map((i) => (i.id === editId ? data : i)));
        showToast("success", `แก้ไข${meta.singular}เรียบร้อยแล้ว`);
      } else {
        setItems((prev) =>
          [...prev, data].sort((a, b) => a.code.localeCompare(b.code)),
        );
        showToast("success", `เพิ่ม${meta.singular}ใหม่เรียบร้อยแล้ว`);
      }

      setFormOpen(false);
      setEditingItem(null);
    } catch {
      setFormError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    try {
      setIsDeleting(true);
      const res = await fetch(
        `${basePath}/api/org/${resource}/${deletingItem.id}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error("ไม่สามารถลบรายการได้");

      setItems((prev) => prev.filter((i) => i.id !== deletingItem.id));
      setDeletingItem(null);
      showToast("success", `ลบ${meta.singular}เรียบร้อยแล้ว`);
    } catch {
      showToast("error", "เกิดข้อผิดพลาดในการลบข้อมูล");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          className={`p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 shadow-lg ${
            toast.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-300 dark:ring-emerald-500/40"
              : "bg-rose-50 dark:bg-rose-950/90 text-rose-800 dark:text-rose-200 ring-1 ring-rose-300 dark:ring-rose-500/40"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header Banner + ปุ่ม Resync */}
      <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#1E1B4B] to-[#0F2942] dark:from-[#060912] dark:via-[#141236] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
              <HeaderIcon className="w-3.5 h-3.5 text-cyan-300" />
              <span>{meta.badge}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
              {meta.title}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200/85 mt-1">
              {meta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={fetchLatest}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white ring-1 ring-white/20 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-cyan-300 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>รีเฟรช</span>
            </button>

            <button
              type="button"
              onClick={() => setResyncOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-emerald-50 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-teal-950/40 ring-1 ring-white/25 transition cursor-pointer"
            >
              <DatabaseBackup className="w-4 h-4 text-emerald-200" />
              <span>Resync ({meta.sourceTable})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setFormError("");
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-600 hover:brightness-110 shadow-lg shadow-indigo-950/40 ring-1 ring-white/25 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่ม{meta.singular}ใหม่</span>
            </button>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="px-3.5 py-2.5 rounded-2xl bg-white/7 ring-1 ring-white/10 flex items-center justify-between">
            <span className="text-xs text-indigo-200">ทั้งหมด</span>
            <span className="text-base font-bold text-white tabular-nums">
              {items.length}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-400/25 flex items-center justify-between">
            <span className="text-xs text-emerald-200">เปิดใช้งาน</span>
            <span className="text-base font-bold text-emerald-200 tabular-nums">
              {activeCount}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-2xl bg-rose-500/15 ring-1 ring-rose-400/25 flex items-center justify-between">
            <span className="text-xs text-rose-200">ปิดใช้งาน</span>
            <span className="text-base font-bold text-rose-200 tabular-nums">
              {items.length - activeCount}
            </span>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="p-4 sm:p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={`ค้นหารหัส หรือชื่อ${meta.singular}...`}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/80 ring-1 ring-slate-200/80 dark:ring-white/10 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100/85 dark:bg-slate-800/85 p-1 rounded-2xl">
            {(
              [
                { key: "ALL", label: "ทั้งหมด" },
                { key: "ACTIVE", label: "เปิดใช้งาน" },
                { key: "INACTIVE", label: "ปิดใช้งาน" },
              ] as const
            ).map((tab) => (
              <button
                type="button"
                key={tab.key}
                onClick={() => {
                  setStatusTab(tab.key);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  statusTab === tab.key
                    ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(searchQuery || statusTab !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusTab("ALL");
                setCurrentPage(1);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ล้าง</span>
            </button>
          )}
        </div>
      </section>

      {/* Table + Pagination */}
      <OrgMasterTable
        resource={resource}
        rows={paginatedItems}
        totalFilteredCount={filteredItems.length}
        currentPage={safePage}
        pageSize={pageSize}
        processingId={processingId}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        onToggleStatus={handleToggleStatus}
        onEdit={(item) => {
          setEditingItem(item);
          setFormError("");
          setFormOpen(true);
        }}
        onDelete={(item) => setDeletingItem(item)}
      />

      {/* Create / Edit Modal */}
      <OrgMasterFormModal
        key={editingItem ? `edit-${editingItem.id}` : `new-${formOpen}`}
        isOpen={formOpen}
        resource={resource}
        singularLabel={meta.singular}
        codePlaceholder={meta.codePlaceholder}
        namePlaceholder={meta.namePlaceholder}
        editingItem={editingItem}
        positionTypes={positionTypes}
        isSubmitting={isSubmitting}
        serverError={formError}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleSubmitForm}
      />

      {/* Person DB Resync Modal (172.16.101.34) */}
      <PersonDbResyncModal
        isOpen={resyncOpen}
        sourceTableName={meta.sourceTable}
        targetTitle={meta.title}
        endpointPath={`${basePath}/api/org/${resource}/resync`}
        onClose={() => setResyncOpen(false)}
        onSuccess={async (summary) => {
          await fetchLatest();
          showToast(
            "success",
            `Resync ${meta.sourceTable} สำเร็จ: เพิ่มใหม่ ${summary.created} รายการ, อัปเดต ${summary.updated} รายการ`,
          );
        }}
      />

      {/* Delete Modal */}
      {deletingItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeletingItem(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                ยืนยันการลบ{meta.singular}?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
                คุณกำลังจะลบ{" "}
                <strong className="text-slate-800 dark:text-slate-200">
                  {deletingItem.code} • {deletingItem.name}
                </strong>{" "}
                ออกจากระบบ
              </p>
            </div>
            <div className="pt-2 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                disabled={isDeleting}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>ยกเลิก</span>
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-rose-600 to-red-600 cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeleting ? "กำลังลบ..." : "ยืนยันลบ"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

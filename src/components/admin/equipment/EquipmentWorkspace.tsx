"use client";

import { useState, useMemo, useCallback } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type {
  EquipmentRecord,
  EquipmentFormPayload,
  EquipmentStatusType,
} from "./types";
import EquipmentHeaderBar from "./EquipmentHeaderBar";
import EquipmentFilterBar, {
  type EquipmentFilterTab,
} from "./EquipmentFilterBar";
import EquipmentTable from "./EquipmentTable";
import EquipmentFormModal from "./EquipmentFormModal";
import DeleteEquipmentModal from "./DeleteEquipmentModal";

export interface EquipmentWorkspaceProps {
  initialEquipments: EquipmentRecord[];
}

export default function EquipmentWorkspace({
  initialEquipments,
}: EquipmentWorkspaceProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

  const [equipments, setEquipments] =
    useState<EquipmentRecord[]>(initialEquipments);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [statusTab, setStatusTab] = useState<EquipmentFilterTab>("ALL");

  // Pagination States (10, 20, 50, 100)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Modal States
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] =
    useState<EquipmentRecord | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState("");

  const [deletingEquipment, setDeletingEquipment] =
    useState<EquipmentRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast Notification
  const [toastBanner, setToastBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showFeedback = (type: "success" | "error", text: string) => {
    setToastBanner({ type, text });
    setTimeout(() => {
      setToastBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const fetchLatestEquipments = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const res = await fetch(`${basePath}/api/equipment`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data: EquipmentRecord[] = await res.json();
        setEquipments(data);
      }
    } catch {
      showFeedback("error", "ไม่สามารถรีเฟรชข้อมูลอุปกรณ์ได้");
    } finally {
      setIsRefreshing(false);
    }
  }, [basePath]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    equipments.forEach((eq) => {
      if (eq.category) unique.add(eq.category);
    });
    return Array.from(unique);
  }, [equipments]);

  const stats = useMemo(() => {
    let activeItems = 0;
    let maintenanceItems = 0;
    let totalUnits = 0;
    equipments.forEach((eq) => {
      if (eq.status === "ACTIVE") activeItems++;
      else maintenanceItems++;
      totalUnits += eq.totalQty;
    });
    return {
      totalItems: equipments.length,
      activeItems,
      maintenanceItems,
      totalUnits,
    };
  }, [equipments]);

  const filteredEquipments = useMemo(() => {
    return equipments.filter((eq) => {
      if (statusTab !== "ALL" && eq.status !== statusTab) return false;
      if (selectedCategory !== "ALL" && eq.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = eq.code.toLowerCase().includes(q);
        const matchName = eq.name.toLowerCase().includes(q);
        const matchCat = eq.category.toLowerCase().includes(q);
        if (!matchCode && !matchName && !matchCat) return false;
      }
      return true;
    });
  }, [equipments, statusTab, selectedCategory, searchQuery]);

  // คำนวณรายการในหน้าปัจจุบัน
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEquipments.length / pageSize),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedEquipments = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredEquipments.slice(start, start + pageSize);
  }, [filteredEquipments, safeCurrentPage, pageSize]);

  const hasActiveFilters =
    Boolean(searchQuery) || selectedCategory !== "ALL" || statusTab !== "ALL";

  const handleToggleStatus = async (
    equipment: EquipmentRecord,
    nextStatus: EquipmentStatusType,
  ) => {
    try {
      setProcessingId(equipment.id);
      const res = await fetch(`${basePath}/api/equipment/${equipment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "ไม่สามารถเปลี่ยนสถานะอุปกรณ์ได้");
      }

      setEquipments((prev) =>
        prev.map((eq) => (eq.id === equipment.id ? data : eq)),
      );
      showFeedback(
        "success",
        nextStatus === "ACTIVE"
          ? `เปิดใช้งาน "${equipment.name}" เรียบร้อยแล้ว`
          : `ปรับสถานะ "${equipment.name}" เป็นซ่อมบำรุง/งดใช้แล้ว`,
      );
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเปลี่ยนสถานะ",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleFormSubmit = async (
    payload: EquipmentFormPayload,
    editId?: string,
  ) => {
    try {
      setIsSubmittingForm(true);
      setFormServerError("");

      const url = editId
        ? `${basePath}/api/equipment/${editId}`
        : `${basePath}/api/equipment`;
      const method = editId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormServerError(data?.error || "ไม่สามารถบันทึกข้อมูลอุปกรณ์ได้");
        return;
      }

      if (editId) {
        setEquipments((prev) =>
          prev.map((eq) => (eq.id === editId ? data : eq)),
        );
        showFeedback("success", "บันทึกการแก้ไขข้อมูลอุปกรณ์เรียบร้อยแล้ว");
      } else {
        setEquipments((prev) =>
          [...prev, data].sort((a, b) => a.code.localeCompare(b.code)),
        );
        showFeedback("success", "เพิ่มอุปกรณ์ใหม่เข้าสู่ระบบเรียบร้อยแล้ว");
      }

      setFormModalOpen(false);
      setEditingEquipment(null);
    } catch {
      setFormServerError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      const res = await fetch(`${basePath}/api/equipment/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setDeletingEquipment(null);
        throw new Error(data?.error || "ไม่สามารถลบอุปกรณ์ได้");
      }

      setEquipments((prev) => prev.filter((eq) => eq.id !== id));
      setDeletingEquipment(null);
      showFeedback("success", "ลบอุปกรณ์ออกจากระบบเรียบร้อยแล้ว");
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการลบข้อมูล",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Feedback Toast */}
      {toastBanner && (
        <div
          role="status"
          className={`p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 shadow-lg transition-all ${
            toastBanner.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-300 dark:ring-emerald-500/40"
              : "bg-rose-50 dark:bg-rose-950/90 text-rose-800 dark:text-rose-200 ring-1 ring-rose-300 dark:ring-rose-500/40"
          }`}
        >
          {toastBanner.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          )}
          <span>{toastBanner.text}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <EquipmentHeaderBar
        stats={stats}
        isRefreshing={isRefreshing}
        onRefresh={fetchLatestEquipments}
        onOpenCreate={() => {
          setEditingEquipment(null);
          setFormServerError("");
          setFormModalOpen(true);
        }}
      />

      {/* 2. Search & Category Filter */}
      <EquipmentFilterBar
        categories={categories}
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
        statusTab={statusTab}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        onCategoryChange={(cat) => {
          setSelectedCategory(cat);
          setCurrentPage(1);
        }}
        onStatusTabChange={(tab) => {
          setStatusTab(tab);
          setCurrentPage(1);
        }}
        onResetFilters={() => {
          setSearchQuery("");
          setSelectedCategory("ALL");
          setStatusTab("ALL");
          setCurrentPage(1);
        }}
      />

      {/* 3. Premium Data Table + Pagination */}
      <EquipmentTable
        equipments={paginatedEquipments}
        totalFilteredCount={filteredEquipments.length}
        currentPage={safeCurrentPage}
        pageSize={pageSize}
        pageSizeOptions={[10, 20, 50, 100]}
        processingId={processingId}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        onToggleStatus={handleToggleStatus}
        onEdit={(item) => {
          setEditingEquipment(item);
          setFormServerError("");
          setFormModalOpen(true);
        }}
        onDelete={(item) => setDeletingEquipment(item)}
      />

      {/* 4. Create / Edit Modal */}
      <EquipmentFormModal
        key={
          editingEquipment
            ? `edit-eq-${editingEquipment.id}`
            : `new-eq-${formModalOpen}`
        }
        isOpen={formModalOpen}
        editingEquipment={editingEquipment}
        isSubmitting={isSubmittingForm}
        serverError={formServerError}
        onClose={() => {
          setFormModalOpen(false);
          setEditingEquipment(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* 5. Delete Confirmation Modal */}
      <DeleteEquipmentModal
        equipment={deletingEquipment}
        isDeleting={isDeleting}
        onClose={() => setDeletingEquipment(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

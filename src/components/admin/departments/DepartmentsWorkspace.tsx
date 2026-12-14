"use client";

import { useState, useMemo, useCallback } from "react";
import { orgService } from "@/services/orgService";
import { notify } from "@/lib/toast";
import type {
  DepartmentRecord,
  DepartmentFormPayload,
  DepartmentStatusFilter,
} from "./types";
import DepartmentsHeaderBar from "./DepartmentsHeaderBar";
import DepartmentsFilterBar from "./DepartmentsFilterBar";
import DepartmentsTable from "./DepartmentsTable";
import DepartmentFormModal from "./DepartmentFormModal";
import DeleteDepartmentModal from "./DeleteDepartmentModal";
import PersonDbResyncModal from "@/components/admin/common/PersonDbResyncModal";

export interface DepartmentsWorkspaceProps {
  initialDepartments: DepartmentRecord[];
}

export default function DepartmentsWorkspace({
  initialDepartments,
}: DepartmentsWorkspaceProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

  const [departments, setDepartments] =
    useState<DepartmentRecord[]>(initialDepartments);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<DepartmentStatusFilter>("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] =
    useState<DepartmentRecord | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState("");

  const [resyncOpen, setResyncOpen] = useState(false);

  const [deletingDepartment, setDeletingDepartment] =
    useState<DepartmentRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLatestDepartments = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const data = await orgService.getDepartments<DepartmentRecord>();
      setDepartments(data);
    } catch (err) {
      notify.error({
        title: "รีเฟรชข้อมูลไม่สำเร็จ",
        description:
          err instanceof Error
            ? err.message
            : "ไม่สามารถดึงข้อมูลล่าสุดจากเซิร์ฟเวอร์ได้",
      });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const stats = useMemo(() => {
    let active = 0;
    let inactive = 0;
    departments.forEach((d) => {
      if (d.isActive) active++;
      else inactive++;
    });
    return { total: departments.length, active, inactive };
  }, [departments]);

  const filteredDepartments = useMemo(() => {
    return departments.filter((d) => {
      if (statusTab === "ACTIVE" && !d.isActive) return false;
      if (statusTab === "INACTIVE" && d.isActive) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = String(d.dep_id).includes(q);
        const matchName = d.dep_name.toLowerCase().includes(q);
        const matchPhone = (d.dep_phone || "").toLowerCase().includes(q);
        if (!matchId && !matchName && !matchPhone) return false;
      }
      return true;
    });
  }, [departments, statusTab, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDepartments.length / pageSize),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedDepartments = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredDepartments.slice(start, start + pageSize);
  }, [filteredDepartments, safeCurrentPage, pageSize]);

  const hasActiveFilters = Boolean(searchQuery) || statusTab !== "ALL";

  const handleToggleStatus = async (row: DepartmentRecord) => {
    try {
      setProcessingId(row.dep_id);
      const nextActive = !row.isActive;
      const updated = await orgService.updateDepartment<DepartmentRecord>(
        row.dep_id,
        {
          isActive: nextActive,
        },
      );

      setDepartments((prev) => [
        updated,
        ...prev.filter((d) => d.dep_id !== row.dep_id),
      ]);
      setCurrentPage(1);

      notify.updated({
        title: nextActive ? "เปิดใช้งานแผนกแล้ว" : "ปิดใช้งานแผนกแล้ว",
        description: `${row.dep_name} (dep_id: ${row.dep_id})`,
        toastId: `toggle-dept-${row.dep_id}`,
      });
    } catch (err) {
      notify.error({
        title: "เปลี่ยนสถานะไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการอัปเดตสถานะ",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleFormSubmit = async (
    payload: DepartmentFormPayload,
    editDepId?: number,
  ) => {
    try {
      setIsSubmittingForm(true);
      setFormServerError("");

      if (editDepId !== undefined) {
        const updated = await orgService.updateDepartment<DepartmentRecord>(
          editDepId,
          payload,
        );
        setDepartments((prev) => [
          updated,
          ...prev.filter((d) => d.dep_id !== editDepId),
        ]);
        notify.updated({
          title: "แก้ไขข้อมูลแผนกสำเร็จ",
          description: `อัปเดต "${updated.dep_name}" เรียบร้อยแล้ว`,
        });
      } else {
        const created =
          await orgService.createDepartment<DepartmentRecord>(payload);
        setDepartments((prev) => [created, ...prev]);
        notify.created({
          title: "เพิ่มแผนกใหม่สำเร็จ",
          description: `บันทึก "${created.dep_name}" เข้าสู่ระบบแล้ว`,
        });
      }

      setCurrentPage(1);
      setFormOpen(false);
      setEditingDepartment(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลแผนกได้";
      setFormServerError(msg);
      notify.error({
        title: "บันทึกข้อมูลไม่สำเร็จ",
        description: msg,
      });
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleConfirmDelete = async (depId: number) => {
    const targetName = deletingDepartment?.dep_name || `#${depId}`;
    try {
      setIsDeleting(true);
      await orgService.deleteDepartment(depId);

      setDepartments((prev) => prev.filter((d) => d.dep_id !== depId));
      setDeletingDepartment(null);
      notify.deleted({
        title: "ลบข้อมูลแผนกเรียบร้อยแล้ว",
        description: `ลบ "${targetName}" ออกจากระบบถาวรแล้ว`,
      });
    } catch (err) {
      notify.error({
        title: "ลบข้อมูลไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการลบข้อมูล",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DepartmentsHeaderBar
        stats={stats}
        isRefreshing={isRefreshing}
        onRefresh={fetchLatestDepartments}
        onOpenResync={() => setResyncOpen(true)}
        onOpenCreate={() => {
          setEditingDepartment(null);
          setFormServerError("");
          setFormOpen(true);
        }}
      />

      <DepartmentsFilterBar
        searchQuery={searchQuery}
        statusTab={statusTab}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        onStatusTabChange={(tab) => {
          setStatusTab(tab);
          setCurrentPage(1);
        }}
        onResetFilters={() => {
          setSearchQuery("");
          setStatusTab("ALL");
          setCurrentPage(1);
        }}
      />

      <DepartmentsTable
        rows={paginatedDepartments}
        totalFilteredCount={filteredDepartments.length}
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
          setEditingDepartment(item);
          setFormServerError("");
          setFormOpen(true);
        }}
        onDelete={(item) => setDeletingDepartment(item)}
      />

      <DepartmentFormModal
        key={
          editingDepartment
            ? `edit-dept-${editingDepartment.dep_id}`
            : `new-dept-${formOpen}`
        }
        isOpen={formOpen}
        editingDepartment={editingDepartment}
        existingDepartments={departments}
        isSubmitting={isSubmittingForm}
        serverError={formServerError}
        onClose={() => {
          setFormOpen(false);
          setEditingDepartment(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <PersonDbResyncModal
        isOpen={resyncOpen}
        sourceTableName="tbl_department"
        targetTitle="แผนก / กลุ่มงาน"
        endpointPath={`${basePath}/api/org/departments/resync`}
        onClose={() => setResyncOpen(false)}
        onSuccess={async (summary) => {
          await fetchLatestDepartments();
          setCurrentPage(1);
          notify.synced({
            title: "Resync ข้อมูลแผนกสำเร็จ",
            description: `เพิ่มใหม่ ${summary.created} แผนก, อัปเดต ${summary.updated} แผนก`,
            toastId: "resync-departments",
          });
        }}
      />

      <DeleteDepartmentModal
        department={deletingDepartment}
        isDeleting={isDeleting}
        onClose={() => setDeletingDepartment(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

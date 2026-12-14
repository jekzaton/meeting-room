"use client";

import { useState, useMemo, useCallback } from "react";
import { positionService } from "@/services/positionService";
import { notify } from "@/lib/toast";
import type {
  PositionRecord,
  PositionFormPayload,
  PositionStatusFilter,
} from "./types";
import PositionsHeaderBar from "./PositionsHeaderBar";
import PositionsFilterBar from "./PositionsFilterBar";
import PositionsTable from "./PositionsTable";
import PositionFormModal from "./PositionFormModal";
import DeletePositionModal from "./DeletePositionModal";
import PersonDbResyncModal from "@/components/admin/common/PersonDbResyncModal";

export interface PositionsWorkspaceProps {
  initialPositions: PositionRecord[];
}

export default function PositionsWorkspace({
  initialPositions,
}: PositionsWorkspaceProps) {
  const [positions, setPositions] =
    useState<PositionRecord[]>(initialPositions);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<PositionStatusFilter>("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPosition, setEditingPosition] = useState<PositionRecord | null>(
    null,
  );
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState("");

  const [resyncOpen, setResyncOpen] = useState(false);

  const [deletingPosition, setDeletingPosition] =
    useState<PositionRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLatestPositions = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const data = await positionService.getPositions();
      setPositions(data);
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
    positions.forEach((p) => {
      if (p.isActive) active++;
      else inactive++;
    });
    return { total: positions.length, active, inactive };
  }, [positions]);

  const filteredPositions = useMemo(() => {
    return positions.filter((p) => {
      if (statusTab === "ACTIVE" && !p.isActive) return false;
      if (statusTab === "INACTIVE" && p.isActive) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = String(p.ps_id).includes(q);
        const matchName = p.ps_name.toLowerCase().includes(q);
        if (!matchId && !matchName) return false;
      }
      return true;
    });
  }, [positions, statusTab, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPositions.length / pageSize),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedPositions = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredPositions.slice(start, start + pageSize);
  }, [filteredPositions, safeCurrentPage, pageSize]);

  const hasActiveFilters = Boolean(searchQuery) || statusTab !== "ALL";

  const handleToggleStatus = async (row: PositionRecord) => {
    try {
      setProcessingId(row.ps_id);
      const nextActive = !row.isActive;
      const updated = await positionService.updatePosition(row.ps_id, {
        isActive: nextActive,
      });

      setPositions((prev) => [
        updated,
        ...prev.filter((p) => p.ps_id !== row.ps_id),
      ]);
      setCurrentPage(1);

      notify.updated({
        title: nextActive ? "เปิดใช้งานตำแหน่งแล้ว" : "ปิดใช้งานตำแหน่งแล้ว",
        description: `${row.ps_name} (ps_id: ${row.ps_id})`,
        toastId: `toggle-pos-${row.ps_id}`,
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
    payload: PositionFormPayload,
    editPsId?: number,
  ) => {
    try {
      setIsSubmittingForm(true);
      setFormServerError("");

      if (editPsId !== undefined) {
        const updated = await positionService.updatePosition(editPsId, payload);
        setPositions((prev) => [
          updated,
          ...prev.filter((p) => p.ps_id !== editPsId),
        ]);
        notify.updated({
          title: "แก้ไขข้อมูลตำแหน่งสำเร็จ",
          description: `อัปเดต "${updated.ps_name}" เรียบร้อยแล้ว`,
        });
      } else {
        const created = await positionService.createPosition(payload);
        setPositions((prev) => [created, ...prev]);
        notify.created({
          title: "เพิ่มตำแหน่งใหม่สำเร็จ",
          description: `บันทึก "${created.ps_name}" เข้าสู่ระบบแล้ว`,
        });
      }

      setCurrentPage(1);
      setFormOpen(false);
      setEditingPosition(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลตำแหน่งได้";
      setFormServerError(msg);
      notify.error({
        title: "บันทึกข้อมูลไม่สำเร็จ",
        description: msg,
      });
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleConfirmDelete = async (psId: number) => {
    const targetName = deletingPosition?.ps_name || `#${psId}`;
    try {
      setIsDeleting(true);
      await positionService.deletePosition(psId);

      setPositions((prev) => prev.filter((p) => p.ps_id !== psId));
      setDeletingPosition(null);
      notify.deleted({
        title: "ลบข้อมูลตำแหน่งเรียบร้อยแล้ว",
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
      <PositionsHeaderBar
        stats={stats}
        isRefreshing={isRefreshing}
        onRefresh={fetchLatestPositions}
        onOpenResync={() => setResyncOpen(true)}
        onOpenCreate={() => {
          setEditingPosition(null);
          setFormServerError("");
          setFormOpen(true);
        }}
      />

      <PositionsFilterBar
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

      <PositionsTable
        rows={paginatedPositions}
        totalFilteredCount={filteredPositions.length}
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
          setEditingPosition(item);
          setFormServerError("");
          setFormOpen(true);
        }}
        onDelete={(item) => setDeletingPosition(item)}
      />

      <PositionFormModal
        key={
          editingPosition
            ? `edit-pos-${editingPosition.ps_id}`
            : `new-pos-${formOpen}`
        }
        isOpen={formOpen}
        editingPosition={editingPosition}
        existingPositions={positions}
        isSubmitting={isSubmittingForm}
        serverError={formServerError}
        onClose={() => {
          setFormOpen(false);
          setEditingPosition(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <PersonDbResyncModal
        isOpen={resyncOpen}
        sourceTableName="tbl_position"
        targetTitle="ตำแหน่งบุคลากร"
        endpointPath="/org/positions/resync"
        onClose={() => setResyncOpen(false)}
        onSuccess={async (summary) => {
          await fetchLatestPositions();
          setCurrentPage(1);
          notify.synced({
            title: "Resync ข้อมูลตำแหน่งสำเร็จ",
            description: `เพิ่มใหม่ ${summary.created} ตำแหน่ง, อัปเดต ${summary.updated} ตำแหน่ง`,
            toastId: "resync-positions",
          });
        }}
      />

      <DeletePositionModal
        position={deletingPosition}
        isDeleting={isDeleting}
        onClose={() => setDeletingPosition(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

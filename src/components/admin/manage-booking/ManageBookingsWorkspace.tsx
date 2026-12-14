"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import { apiClient } from "@/lib/axios";
import { notify } from "@/lib/toast";
import PaginationBar from "@/components/common/PaginationBar";
import ManageBookingsHeaderBar from "./ManageBookingsHeaderBar";
import ManageBookingsFilterBar from "./ManageBookingsFilterBar";
import ManageBookingsTable from "./ManageBookingsTable";
import EditBookingModal from "./EditBookingModal";
import DeleteManageBookingModal from "./DeleteManageBookingModal";
import type {
  BookingStatusType,
  EditBookingPayload,
  ManageBookingRecord,
  ManageDepartmentOption,
  ManageEquipmentOption,
  ManageRoomOption,
  ManageStatusFilter,
} from "./types";

export interface ManageBookingsWorkspaceProps {
  initialBookings: ManageBookingRecord[];
  rooms: ManageRoomOption[];
  departments: ManageDepartmentOption[];
  equipments: ManageEquipmentOption[];
}

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

function formatLocalDateYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatThaiShortDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  if (!y || !m || !d) return ymd;
  return new Date(y, m - 1, d).toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ManageBookingsWorkspace({
  initialBookings,
  rooms,
  departments,
  equipments,
}: ManageBookingsWorkspaceProps) {
  const tableTopRef = useRef<HTMLDivElement>(null);

  const [bookings, setBookings] =
    useState<ManageBookingRecord[]>(initialBookings);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("ALL");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<ManageStatusFilter>("ALL");

  // Pagination States (10, 20, 50, 100 รายการต่อหน้า)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [editingBooking, setEditingBooking] =
    useState<ManageBookingRecord | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [deletingBooking, setDeletingBooking] =
    useState<ManageBookingRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLatestBookings = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const { data } = await apiClient.get<ManageBookingRecord[]>("/bookings");
      setBookings(data);
      notify.synced({
        title: "รีเฟรชรายการจองล่าสุดแล้ว",
        description: `พบรายการจองทั้งหมด ${data.length} รายการ`,
        toastId: "admin-manage-bookings-refresh",
      });
    } catch (err) {
      notify.error({
        title: "ไม่สามารถรีเฟรชข้อมูลได้",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเชื่อมต่อ",
      });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // 1. กรองตามช่วงวันที่ + ห้องประชุม + คำค้นหา (ใช้คำนวณตัวเลขบน KPI Cards ทั้ง 4 ใบ)
  const scopedBookings = useMemo(() => {
    let rangeStartTs: number | null = null;
    let rangeEndTs: number | null = null;

    if (startDateFilter) {
      const [sy, sm, sd] = startDateFilter.split("-").map(Number);
      if (sy && sm && sd) {
        rangeStartTs = new Date(sy, sm - 1, sd, 0, 0, 0, 0).getTime();
      }
    }
    if (endDateFilter) {
      const [ey, em, ed] = endDateFilter.split("-").map(Number);
      if (ey && em && ed) {
        rangeEndTs = new Date(ey, em - 1, ed, 23, 59, 59, 999).getTime();
      }
    }

    return bookings.filter((b) => {
      if (selectedRoomId !== "ALL" && b.roomId !== selectedRoomId) return false;

      if (rangeStartTs !== null || rangeEndTs !== null) {
        const bStart = new Date(b.startTime).getTime();
        const bEnd = new Date(b.endTime).getTime();
        if (rangeStartTs !== null && bEnd < rangeStartTs) return false;
        if (rangeEndTs !== null && bStart > rangeEndTs) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchBy = b.bookedBy.toLowerCase().includes(q);
        const matchDept = (b.department || "").toLowerCase().includes(q);
        const matchRoom = b.room.name.toLowerCase().includes(q);
        const matchPhone =
          (b.internalPhone || "").toLowerCase().includes(q) ||
          (b.mobilePhone || "").toLowerCase().includes(q);
        if (
          !matchTitle &&
          !matchBy &&
          !matchDept &&
          !matchRoom &&
          !matchPhone
        ) {
          return false;
        }
      }

      return true;
    });
  }, [bookings, selectedRoomId, startDateFilter, endDateFilter, searchQuery]);

  // 2. คำนวณตัวเลขบน KPI Cards ทั้ง 4 ใบตามช่วงวันที่/ตัวกรองที่เลือก
  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejectedOrCancelled = 0;
    scopedBookings.forEach((b) => {
      if (b.status === "PENDING") pending++;
      else if (b.status === "APPROVED") approved++;
      else rejectedOrCancelled++;
    });
    return {
      all: scopedBookings.length,
      pending,
      approved,
      rejectedOrCancelled,
    };
  }, [scopedBookings]);

  // 3. กรองต่อด้วยแท็บสถานะที่เลือกเพื่อแสดงในตาราง
  const filteredBookings = useMemo(() => {
    return scopedBookings.filter((b) => {
      if (statusFilter === "PENDING" && b.status !== "PENDING") return false;
      if (statusFilter === "APPROVED" && b.status !== "APPROVED") return false;
      if (
        statusFilter === "REJECTED_CANCELLED" &&
        b.status !== "REJECTED" &&
        b.status !== "CANCELLED"
      ) {
        return false;
      }
      return true;
    });
  }, [scopedBookings, statusFilter]);

  // ป้ายแสดงช่วงวันที่ภาษาไทยสำหรับแถบแจ้งเตือนบน Header
  const dateRangeLabel = useMemo(() => {
    if (startDateFilter && endDateFilter) {
      if (startDateFilter === endDateFilter) {
        return `วันที่ ${formatThaiShortDate(startDateFilter)}`;
      }
      return `${formatThaiShortDate(startDateFilter)} – ${formatThaiShortDate(endDateFilter)}`;
    }
    if (startDateFilter) {
      return `ตั้งแต่วันที่ ${formatThaiShortDate(startDateFilter)} เป็นต้นไป`;
    }
    if (endDateFilter) {
      return `จนถึงวันที่ ${formatThaiShortDate(endDateFilter)}`;
    }
    return null;
  }, [startDateFilter, endDateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedBookings = useMemo(
    () => filteredBookings.slice(startIndex, startIndex + pageSize),
    [filteredBookings, startIndex, pageSize],
  );

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage);
    tableTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setCurrentPage(1);
  };

  const handleApplyDatePreset = (
    preset: "TODAY" | "NEXT_7_DAYS" | "THIS_MONTH",
  ) => {
    const now = new Date();
    if (preset === "TODAY") {
      const today = formatLocalDateYMD(now);
      setStartDateFilter(today);
      setEndDateFilter(today);
    } else if (preset === "NEXT_7_DAYS") {
      const next7 = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 7,
      );
      setStartDateFilter(formatLocalDateYMD(now));
      setEndDateFilter(formatLocalDateYMD(next7));
    } else {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDateFilter(formatLocalDateYMD(firstDay));
      setEndDateFilter(formatLocalDateYMD(lastDay));
    }
    setCurrentPage(1);
  };

  const isFilteredByScope =
    Boolean(searchQuery) ||
    selectedRoomId !== "ALL" ||
    Boolean(startDateFilter) ||
    Boolean(endDateFilter);

  const hasActiveFilters = isFilteredByScope || statusFilter !== "ALL";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedRoomId("ALL");
    setStartDateFilter("");
    setEndDateFilter("");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  const handleChangeStatus = async (id: string, status: BookingStatusType) => {
    try {
      setProcessingId(id);
      const { data } = await apiClient.patch<ManageBookingRecord>(
        `/bookings/${id}`,
        { status },
      );

      setBookings((prev) => prev.map((b) => (b.id === id ? data : b)));

      if (status === "APPROVED") {
        notify.approved({
          title: "อนุมัติรายการจองแล้ว",
          description: `อนุมัติรายการ "${data.title}" เรียบร้อยแล้ว`,
        });
      } else if (status === "REJECTED") {
        notify.rejected({
          title: "ไม่อนุมัติรายการจอง",
          description: `ปฏิเสธรายการ "${data.title}" เรียบร้อยแล้ว`,
        });
      } else if (status === "CANCELLED") {
        notify.warning({
          title: "ยกเลิกรายการจองแล้ว",
          description: `ยกเลิกรายการ "${data.title}" เรียบร้อยแล้ว`,
        });
      }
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

  const handleSaveEdit = async (id: string, payload: EditBookingPayload) => {
    try {
      setIsSavingEdit(true);
      const { data } = await apiClient.patch<ManageBookingRecord>(
        `/bookings/${id}`,
        payload,
      );

      setBookings((prev) => prev.map((b) => (b.id === id ? data : b)));
      setEditingBooking(null);

      notify.updated({
        title: "บันทึกการแก้ไขรายการจองแล้ว",
        description: `อัปเดตข้อมูลและกำหนดการ "${data.title}" เรียบร้อยแล้ว`,
      });
    } catch (err) {
      notify.error({
        title: "บันทึกการแก้ไขไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการแก้ไขข้อมูล",
      });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      await apiClient.delete(`/bookings/${id}`);
      const deletedTitle = deletingBooking?.title || "";

      setBookings((prev) => prev.filter((b) => b.id !== id));
      setDeletingBooking(null);

      notify.deleted({
        title: "ลบรายการจองแล้ว",
        description: `ลบรายการ "${deletedTitle}" ออกจากระบบเรียบร้อยแล้ว`,
      });
    } catch (err) {
      notify.error({
        title: "ลบรายการไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการลบข้อมูล",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner + Dynamic 4 KPI Cards (เปลี่ยนตัวเลขตามช่วงวันที่ทันที) */}
      <ManageBookingsHeaderBar
        counts={counts}
        activeStatus={statusFilter}
        dateRangeLabel={dateRangeLabel}
        isFilteredByScope={isFilteredByScope}
        isRefreshing={isRefreshing}
        onSelectStatus={(st) => {
          setStatusFilter(st);
          setCurrentPage(1);
        }}
        onClearDateRange={() => {
          setStartDateFilter("");
          setEndDateFilter("");
          setCurrentPage(1);
        }}
        onRefresh={fetchLatestBookings}
      />

      {/* 2. Search, Room & Date Range Filter Bar */}
      <ManageBookingsFilterBar
        rooms={rooms}
        searchQuery={searchQuery}
        selectedRoomId={selectedRoomId}
        startDate={startDateFilter}
        endDate={endDateFilter}
        statusFilter={statusFilter}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        onRoomChange={(val) => {
          setSelectedRoomId(val);
          setCurrentPage(1);
        }}
        onStartDateChange={(val) => {
          setStartDateFilter(val);
          setCurrentPage(1);
        }}
        onEndDateChange={(val) => {
          setEndDateFilter(val);
          setCurrentPage(1);
        }}
        onApplyDatePreset={handleApplyDatePreset}
        onStatusChange={(st) => {
          setStatusFilter(st);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
      />

      {/* 3. Bookings Table + Pagination Controls */}
      <div ref={tableTopRef} className="space-y-3.5 scroll-mt-6">
        <ManageBookingsTable
          bookings={paginatedBookings}
          startIndex={startIndex}
          processingId={processingId}
          onChangeStatus={handleChangeStatus}
          onEdit={(item) => setEditingBooking(item)}
          onDelete={(item) => setDeletingBooking(item)}
        />

        <PaginationBar
          currentPage={safePage}
          totalItems={filteredBookings.length}
          pageSize={pageSize}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      {/* 4. Edit / Reschedule Modal */}
      <EditBookingModal
        key={editingBooking ? `edit-${editingBooking.id}` : "edit-closed"}
        booking={editingBooking}
        rooms={rooms}
        departments={departments}
        equipments={equipments}
        isSubmitting={isSavingEdit}
        onClose={() => setEditingBooking(null)}
        onSave={handleSaveEdit}
      />

      {/* 5. Delete Confirmation Modal */}
      <DeleteManageBookingModal
        booking={deletingBooking}
        isDeleting={isDeleting}
        onClose={() => setDeletingBooking(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

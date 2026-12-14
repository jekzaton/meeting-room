"use client";

import { useState, useMemo, useCallback } from "react";
import { CalendarX2, CheckCircle2, AlertCircle } from "lucide-react";
import type {
  BookingRecord,
  BookingFormPayload,
  BookingStatusType,
  RoomOption,
  EquipmentOption,
} from "./types";
import BookingsHeaderBar from "./BookingsHeaderBar";
import BookingsFilterBar, { type FilterStatusTab } from "./BookingsFilterBar";
import BookingItemCard from "./BookingItemCard";
import BookingFormModal from "./BookingFormModal";
import DeleteBookingModal from "./DeleteBookingModal";

export interface BookingsWorkspaceProps {
  initialBookings: BookingRecord[];
  rooms: RoomOption[];
  equipments: EquipmentOption[];
  currentUserName: string;
  isAdmin: boolean;
}

export default function BookingsWorkspace({
  initialBookings,
  rooms,
  equipments,
  currentUserName,
  isAdmin,
}: BookingsWorkspaceProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("ALL");
  const [statusTab, setStatusTab] = useState<FilterStatusTab>("ALL");

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Modal States
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<BookingRecord | null>(
    null,
  );
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState("");

  const [deletingBooking, setDeletingBooking] = useState<BookingRecord | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  // Feedback Banner
  const [toastBanner, setToastBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showFeedback = (type: "success" | "error", text: string) => {
    setToastBanner({ type, text });
    setTimeout(() => {
      setToastBanner((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const fetchLatestBookings = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const res = await fetch(`${basePath}/api/bookings`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data: BookingRecord[] = await res.json();
        setBookings(data);
      }
    } catch {
      showFeedback("error", "ไม่สามารถรีเฟรชข้อมูลล่าสุดได้");
    } finally {
      setIsRefreshing(false);
    }
  }, [basePath]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejectedOrCancelled = 0;
    bookings.forEach((b) => {
      if (b.status === "PENDING") pending++;
      else if (b.status === "APPROVED") approved++;
      else rejectedOrCancelled++;
    });
    return {
      all: bookings.length,
      pending,
      approved,
      rejectedOrCancelled,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (selectedRoom !== "ALL" && b.roomId !== selectedRoom) return false;
      if (statusTab === "PENDING" && b.status !== "PENDING") return false;
      if (statusTab === "APPROVED" && b.status !== "APPROVED") return false;
      if (
        statusTab === "REJECTED_CANCELLED" &&
        b.status !== "REJECTED" &&
        b.status !== "CANCELLED"
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchBy = b.bookedBy.toLowerCase().includes(q);
        const matchDept = (b.department || "").toLowerCase().includes(q);
        const matchRoom = b.room.name.toLowerCase().includes(q);
        if (!matchTitle && !matchBy && !matchDept && !matchRoom) return false;
      }
      return true;
    });
  }, [bookings, selectedRoom, statusTab, searchQuery]);

  const hasActiveFilters =
    Boolean(searchQuery) || selectedRoom !== "ALL" || statusTab !== "ALL";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedRoom("ALL");
    setStatusTab("ALL");
  };

  // เปลี่ยนสถานะ (อนุมัติ / ไม่อนุมัติ / ยกเลิก)
  const handleChangeStatus = async (id: string, status: BookingStatusType) => {
    try {
      setProcessingId(id);
      const res = await fetch(`${basePath}/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "ไม่สามารถอัปเดตสถานะได้");
      }

      setBookings((prev) => prev.map((b) => (b.id === id ? data : b)));
      const labelMap: Record<BookingStatusType, string> = {
        APPROVED: "อนุมัติรายการจองเรียบร้อยแล้ว",
        REJECTED: "ปฏิเสธรายการจองเรียบร้อยแล้ว",
        CANCELLED: "ยกเลิกรายการจองเรียบร้อยแล้ว",
        PENDING: "ปรับสถานะเป็นรออนุมัติแล้ว",
      };
      showFeedback("success", labelMap[status]);
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเปลี่ยนสถานะ",
      );
    } finally {
      setProcessingId(null);
    }
  };

  // สร้างใหม่ หรือ แก้ไขรายการจอง
  const handleFormSubmit = async (
    payload: BookingFormPayload,
    editId?: string,
  ) => {
    try {
      setIsSubmittingForm(true);
      setFormServerError("");

      const url = editId
        ? `${basePath}/api/bookings/${editId}`
        : `${basePath}/api/bookings`;
      const method = editId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormServerError(data?.error || "ไม่สามารถบันทึกข้อมูลได้");
        return;
      }

      if (editId) {
        setBookings((prev) => prev.map((b) => (b.id === editId ? data : b)));
        showFeedback("success", "บันทึกการแก้ไขรายการจองเรียบร้อยแล้ว");
      } else {
        setBookings((prev) => [data, ...prev]);
        showFeedback("success", "สร้างรายการจองห้องประชุมเรียบร้อยแล้ว");
      }

      setFormModalOpen(false);
      setEditingBooking(null);
    } catch {
      setFormServerError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // ลบรายการจอง
  const handleConfirmDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      const res = await fetch(`${basePath}/api/bookings/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "ไม่สามารถลบรายการได้");
      }

      setBookings((prev) => prev.filter((b) => b.id !== id));
      setDeletingBooking(null);
      showFeedback("success", "ลบรายการจองออกจากระบบเรียบร้อยแล้ว");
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
      {/* Toast Notification Banner */}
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

      {/* 1. Header Banner + Summary Pills */}
      <BookingsHeaderBar
        counts={counts}
        isRefreshing={isRefreshing}
        onRefresh={fetchLatestBookings}
        onOpenCreate={() => {
          setEditingBooking(null);
          setFormServerError("");
          setFormModalOpen(true);
        }}
      />

      {/* 2. Search & Filter Controls */}
      <BookingsFilterBar
        rooms={rooms}
        searchQuery={searchQuery}
        selectedRoom={selectedRoom}
        statusTab={statusTab}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchQuery}
        onRoomChange={setSelectedRoom}
        onStatusTabChange={setStatusTab}
        onResetFilters={handleResetFilters}
      />

      {/* 3. Bookings List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            กำลังแสดง{" "}
            <strong className="text-indigo-600 dark:text-cyan-300">
              {filteredBookings.length}
            </strong>{" "}
            รายการ
          </p>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl bg-white/80 dark:bg-slate-900/70 border border-dashed border-slate-200 dark:border-white/15">
            <CalendarX2 className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2.5" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              ไม่พบรายการจองห้องประชุมตามเงื่อนไขที่เลือก
            </p>
            <p className="text-xs text-slate-400 mt-1">
              ลองล้างตัวกรองหรือกดปุ่ม &ldquo;สร้างรายการจองใหม่&rdquo; ด้านบน
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBookings.map((booking) => (
              <BookingItemCard
                key={booking.id}
                booking={booking}
                isAdmin={isAdmin}
                isProcessing={processingId === booking.id}
                onChangeStatus={handleChangeStatus}
                onEdit={(item) => {
                  setEditingBooking(item);
                  setFormServerError("");
                  setFormModalOpen(true);
                }}
                onDelete={(item) => setDeletingBooking(item)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. Create / Edit Modal */}
      <BookingFormModal
        key={
          editingBooking
            ? `edit-${editingBooking.id}`
            : `create-${formModalOpen}`
        }
        isOpen={formModalOpen}
        editingBooking={editingBooking}
        rooms={rooms}
        equipments={equipments}
        defaultBookedBy={currentUserName}
        isAdmin={isAdmin}
        isSubmitting={isSubmittingForm}
        serverError={formServerError}
        onClose={() => {
          setFormModalOpen(false);
          setEditingBooking(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* 5. Delete Confirmation Modal */}
      <DeleteBookingModal
        booking={deletingBooking}
        isDeleting={isDeleting}
        onClose={() => setDeletingBooking(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

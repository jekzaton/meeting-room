"use client";

import { useState, useMemo, useCallback } from "react";
import { DoorClosed, CheckCircle2, AlertCircle } from "lucide-react";
import type { RoomRecord, RoomFormPayload, RoomStatusType } from "./types";
import RoomsHeaderBar from "./RoomsHeaderBar";
import RoomsFilterBar, { type RoomFilterTab } from "./RoomsFilterBar";
import RoomCard from "./RoomCard";
import RoomFormModal from "./RoomFormModal";
import DeleteRoomModal from "./DeleteRoomModal";
import RoomImageGalleryModal from "./RoomImageGalleryModal";

export interface RoomsWorkspaceProps {
  initialRooms: RoomRecord[];
}

export default function RoomsWorkspace({ initialRooms }: RoomsWorkspaceProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

  const [rooms, setRooms] = useState<RoomRecord[]>(initialRooms);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<RoomFilterTab>("ALL");

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Form Modal
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomRecord | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState("");

  // Delete Modal
  const [deletingRoom, setDeletingRoom] = useState<RoomRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Gallery Lightbox Modal
  const [galleryState, setGalleryState] = useState<{
    room: RoomRecord;
    index: number;
  } | null>(null);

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

  const fetchLatestRooms = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const res = await fetch(`${basePath}/api/rooms`, { cache: "no-store" });
      if (res.ok) {
        const data: RoomRecord[] = await res.json();
        setRooms(data);
      }
    } catch {
      showFeedback("error", "ไม่สามารถรีเฟรชข้อมูลห้องประชุมได้");
    } finally {
      setIsRefreshing(false);
    }
  }, [basePath]);

  const stats = useMemo(() => {
    let available = 0;
    let maintenance = 0;
    let totalCapacity = 0;
    rooms.forEach((r) => {
      if (r.status === "AVAILABLE") available++;
      else maintenance++;
      totalCapacity += r.capacity;
    });
    return {
      total: rooms.length,
      available,
      maintenance,
      totalCapacity,
    };
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (statusTab !== "ALL" && r.status !== statusTab) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = r.code.toLowerCase().includes(q);
        const matchName = r.name.toLowerCase().includes(q);
        const matchLoc = r.location.toLowerCase().includes(q);
        if (!matchCode && !matchName && !matchLoc) return false;
      }
      return true;
    });
  }, [rooms, statusTab, searchQuery]);

  const hasActiveFilters = Boolean(searchQuery) || statusTab !== "ALL";

  const handleToggleStatus = async (
    room: RoomRecord,
    nextStatus: RoomStatusType,
  ) => {
    try {
      setProcessingId(room.id);
      const res = await fetch(`${basePath}/api/rooms/${room.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "ไม่สามารถเปลี่ยนสถานะห้องได้");
      }

      setRooms((prev) => prev.map((r) => (r.id === room.id ? data : r)));
      showFeedback(
        "success",
        nextStatus === "AVAILABLE"
          ? `เปิดใช้งาน "${room.name}" เรียบร้อยแล้ว`
          : `ปรับสถานะ "${room.name}" เป็นปิดปรับปรุงแล้ว`,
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
    payload: RoomFormPayload,
    editId?: string,
  ) => {
    try {
      setIsSubmittingForm(true);
      setFormServerError("");

      const url = editId
        ? `${basePath}/api/rooms/${editId}`
        : `${basePath}/api/rooms`;
      const method = editId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormServerError(data?.error || "ไม่สามารถบันทึกข้อมูลห้องได้");
        return;
      }

      if (editId) {
        setRooms((prev) => prev.map((r) => (r.id === editId ? data : r)));
        showFeedback(
          "success",
          "บันทึกการแก้ไขข้อมูลและรูปภาพห้องประชุมเรียบร้อยแล้ว",
        );
      } else {
        setRooms((prev) =>
          [...prev, data].sort((a, b) => a.code.localeCompare(b.code)),
        );
        showFeedback("success", "เพิ่มห้องประชุมใหม่เรียบร้อยแล้ว");
      }

      setFormModalOpen(false);
      setEditingRoom(null);
    } catch {
      setFormServerError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      const res = await fetch(`${basePath}/api/rooms/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setDeletingRoom(null);
        throw new Error(data?.error || "ไม่สามารถลบห้องประชุมได้");
      }

      setRooms((prev) => prev.filter((r) => r.id !== id));
      setDeletingRoom(null);
      showFeedback(
        "success",
        "ลบห้องประชุมและไฟล์รูปภาพออกจากระบบเรียบร้อยแล้ว",
      );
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

      <RoomsHeaderBar
        stats={stats}
        isRefreshing={isRefreshing}
        onRefresh={fetchLatestRooms}
        onOpenCreate={() => {
          setEditingRoom(null);
          setFormServerError("");
          setFormModalOpen(true);
        }}
      />

      <RoomsFilterBar
        searchQuery={searchQuery}
        statusTab={statusTab}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchQuery}
        onStatusTabChange={setStatusTab}
        onResetFilters={() => {
          setSearchQuery("");
          setStatusTab("ALL");
        }}
      />

      <section className="space-y-3">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 px-1">
          กำลังแสดง{" "}
          <strong className="text-indigo-600 dark:text-cyan-300">
            {filteredRooms.length}
          </strong>{" "}
          ห้องประชุม
        </p>

        {filteredRooms.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl bg-white/80 dark:bg-slate-900/70 border border-dashed border-slate-200 dark:border-white/15">
            <DoorClosed className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2.5" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              ไม่พบห้องประชุมตามเงื่อนไขที่ค้นหา
            </p>
            <p className="text-xs text-slate-400 mt-1">
              ลองเปลี่ยนคำค้นหาหรือกดปุ่ม &ldquo;เพิ่มห้องประชุมใหม่&rdquo;
              ด้านบน
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                isProcessing={processingId === room.id}
                onToggleStatus={handleToggleStatus}
                onEdit={(item) => {
                  setEditingRoom(item);
                  setFormServerError("");
                  setFormModalOpen(true);
                }}
                onDelete={(item) => setDeletingRoom(item)}
                onPreviewGallery={(item, index = 0) =>
                  setGalleryState({ room: item, index })
                }
              />
            ))}
          </div>
        )}
      </section>

      <RoomFormModal
        key={
          editingRoom
            ? `edit-room-${editingRoom.id}`
            : `new-room-${formModalOpen}`
        }
        isOpen={formModalOpen}
        editingRoom={editingRoom}
        isSubmitting={isSubmittingForm}
        serverError={formServerError}
        onClose={() => {
          setFormModalOpen(false);
          setEditingRoom(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <DeleteRoomModal
        room={deletingRoom}
        isDeleting={isDeleting}
        onClose={() => setDeletingRoom(null)}
        onConfirm={handleConfirmDelete}
      />

      <RoomImageGalleryModal
        key={
          galleryState
            ? `${galleryState.room.id}-${galleryState.index}`
            : "closed"
        }
        room={galleryState?.room || null}
        initialIndex={galleryState?.index || 0}
        onClose={() => setGalleryState(null)}
      />
    </div>
  );
}

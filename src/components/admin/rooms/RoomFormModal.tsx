"use client";

import { useState, useRef } from "react";
import {
  X,
  DoorOpen,
  Pencil,
  Users,
  MapPin,
  Hash,
  Palette,
  AlertCircle,
  Check,
  ImagePlus,
  Star,
  Trash2,
  Loader2,
  Wrench,
} from "lucide-react";
import {
  ROOM_GRADIENT_PRESETS,
  type RoomRecord,
  type RoomFormPayload,
  type RoomStatusType,
} from "./types";
import { meetingService } from "@/services/meetingService";

interface RoomFormModalProps {
  isOpen: boolean;
  editingRoom: RoomRecord | null;
  isSubmitting: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (payload: RoomFormPayload, editId?: string) => Promise<void>;
}

export default function RoomFormModal({
  isOpen,
  editingRoom,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: RoomFormModalProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(() => editingRoom?.name || "");
  const [code, setCode] = useState(() => editingRoom?.code || "");
  const [capacity, setCapacity] = useState<number>(
    () => editingRoom?.capacity || 20,
  );
  const [location, setLocation] = useState(() => editingRoom?.location || "");
  const [description, setDescription] = useState(
    () => editingRoom?.description || "",
  );
  const [images, setImages] = useState<string[]>(
    () => editingRoom?.images || [],
  );
  const [newlyUploadedUrls, setNewlyUploadedUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [colorTheme, setColorTheme] = useState(
    () => editingRoom?.colorTheme || ROOM_GRADIENT_PRESETS[0].value,
  );
  const [status, setStatus] = useState<RoomStatusType>(
    () => editingRoom?.status || "AVAILABLE",
  );

  if (!isOpen) return null;

  const isAvailable = status === "AVAILABLE";

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError("");
    setIsUploading(true);
    try {
      const uploaded = await meetingService.uploadRoomImages(
        Array.from(fileList),
      );
      setImages((prev) => [...prev, ...uploaded]);
      setNewlyUploadedUrls((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการอัปโหลด",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ตั้งรูปที่เลือกให้เป็นรูปปก (ย้ายมาไว้ตำแหน่งแรก index 0)
  const handleSetAsCover = (targetIndex: number) => {
    if (targetIndex === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(targetIndex, 1);
      return [picked, ...copy];
    });
  };

  // ลบรูปภาพออกจากรายการ
  const handleRemoveImage = async (targetUrl: string) => {
    setImages((prev) => prev.filter((u) => u !== targetUrl));
    if (newlyUploadedUrls.includes(targetUrl)) {
      setNewlyUploadedUrls((prev) => prev.filter((u) => u !== targetUrl));
      await meetingService.cleanupRoomImages([targetUrl]).catch(() => {});
    }
  };

  // กรณีกดยกเลิก/ปิด Modal ให้ลบไฟล์ใหม่ที่อัปโหลดค้างไว้ออกจากเซิร์ฟเวอร์ด้วย
  const handleCancelModal = async () => {
    if (newlyUploadedUrls.length > 0) {
      await meetingService.cleanupRoomImages(newlyUploadedUrls).catch(() => {});
    }
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(
      {
        name,
        code,
        capacity: Number(capacity) || 1,
        location,
        description,
        images,
        colorTheme,
        status,
      },
      editingRoom?.id,
    );
  };

  const combinedError = serverError || uploadError;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={handleCancelModal}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#0F2942] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center">
              {editingRoom ? (
                <Pencil className="w-5 h-5 text-cyan-300" />
              ) : (
                <DoorOpen className="w-5 h-5 text-cyan-300" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {editingRoom ? "แก้ไขข้อมูลห้องประชุม" : "เพิ่มห้องประชุมใหม่"}
              </h2>
              <p className="text-xs text-indigo-200">
                จัดการรูปภาพหลายรูป ความจุ สถานที่ตั้ง และแถบสีประจำห้อง
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCancelModal}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[82vh] overflow-y-auto"
        >
          {combinedError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-200 font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{combinedError}</span>
            </div>
          )}

          {/* โซนจัดการรูปภาพห้องประชุม (อัปโหลดได้หลายรูป + ตั้งภาพปก + ลบรูป) */}
          <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                  <ImagePlus className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                  <span>รูปภาพห้องประชุม ({images.length} รูป)</span>
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  รองรับ JPG, PNG, WEBP ขนาดไม่เกิน 5MB/รูป
                  (รูปแรกจะแสดงเป็นภาพปก)
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden"
              />

              <button
                type="button"
                disabled={isUploading || isSubmitting}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-cyan-600 hover:brightness-105 shadow-xs transition cursor-pointer disabled:opacity-60 shrink-0"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>กำลังอัปโหลด...</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>เพิ่มรูปภาพ</span>
                  </>
                )}
              </button>
            </div>

            {images.length === 0 ? (
              <div
                onClick={() => !isUploading && fileInputRef.current?.click()}
                className="py-7 px-4 rounded-2xl border-2 border-dashed border-slate-300/90 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-cyan-400 text-center cursor-pointer transition"
              >
                <ImagePlus className="w-7 h-7 text-slate-400 mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  คลิกเพื่อเลือกรูปภาพห้องประชุม (เลือกพร้อมกันได้หลายรูป)
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {images.map((url, idx) => (
                  <div
                    key={url}
                    className={`group/thumb relative h-28 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 ${
                      idx === 0
                        ? "ring-2 ring-indigo-500 dark:ring-cyan-400"
                        : "ring-1 ring-slate-300/80 dark:ring-white/15"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${basePath}${url}`}
                      alt={`รูปห้องประชุม ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />

                    {/* Cover Badge */}
                    {idx === 0 && (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white shadow-sm">
                        <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                        ภาพปก
                      </span>
                    )}

                    {/* Hover Overlay Actions */}
                    <div className="absolute inset-0 bg-slate-950/55 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() => handleSetAsCover(idx)}
                          title="ตั้งเป็นภาพปก"
                          className="p-1.5 rounded-xl bg-white/90 hover:bg-white text-indigo-700 text-[10px] font-bold flex items-center gap-1 shadow-sm cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>ตั้งปก</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(url)}
                        title="ลบรูปภาพนี้"
                        className="p-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* รหัสห้อง + ความจุ */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-6">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                รหัสห้องประชุม <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="เช่น RM-101"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="sm:col-span-6">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                ความจุสูงสุด (ที่นั่ง) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-indigo-500 absolute left-3.5 top-3" />
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* ชื่อห้องประชุม */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ชื่อห้องประชุม <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น ห้องประชุมสุพรรณิการ์ (ชั้น 4)"
              required
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* สถานที่ตั้ง (7 คอลัมน์) + สถานะห้องประชุม Toggle (5 คอลัมน์) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-7">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                อาคาร / ชั้น / สถานที่ตั้ง{" "}
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-rose-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="เช่น อาคารอำนวยการ ชั้น 4"
                  required
                  className="w-full h-[44px] pl-10 pr-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="sm:col-span-5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                สถานะห้องประชุม
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={isAvailable}
                onClick={() =>
                  setStatus((prev) =>
                    prev === "AVAILABLE" ? "MAINTENANCE" : "AVAILABLE",
                  )
                }
                className={`group w-full h-[44px] px-3.5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-2.5 cursor-pointer select-none ${
                  isAvailable
                    ? "bg-gradient-to-r from-emerald-50/90 to-teal-50/70 dark:from-emerald-500/15 dark:to-teal-500/10 border-emerald-200 dark:border-emerald-500/30 hover:border-emerald-300 shadow-2xs"
                    : "bg-gradient-to-r from-amber-50/90 to-orange-50/70 dark:from-amber-500/15 dark:to-orange-500/10 border-amber-200 dark:border-amber-500/30 hover:border-amber-300 shadow-2xs"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 transition-all ${
                      isAvailable
                        ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)] animate-pulse"
                        : "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.65)]"
                    }`}
                  />
                  <span
                    className={`text-xs sm:text-sm font-bold truncate ${
                      isAvailable
                        ? "text-emerald-800 dark:text-emerald-200"
                        : "text-amber-800 dark:text-amber-200"
                    }`}
                  >
                    {isAvailable ? "พร้อมใช้งาน" : "ปิดปรับปรุง"}
                  </span>
                </div>

                {/* Pill Switch */}
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
                    isAvailable
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-inner"
                      : "bg-amber-400 dark:bg-amber-600/80 shadow-inner"
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform duration-200 ${
                      isAvailable ? "translate-x-5" : "translate-x-0"
                    }`}
                  >
                    {isAvailable ? (
                      <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                    ) : (
                      <Wrench className="w-2.5 h-2.5 text-amber-600 stroke-[2.5]" />
                    )}
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* เลือกธีมสีไล่เฉดประจำห้อง */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              <Palette className="w-3.5 h-3.5 text-indigo-500" />
              <span>เลือกธีมสีประจำห้องประชุม</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ROOM_GRADIENT_PRESETS.map((preset) => {
                const selected = colorTheme === preset.value;
                return (
                  <button
                    type="button"
                    key={preset.value}
                    onClick={() => setColorTheme(preset.value)}
                    className={`p-2 rounded-xl text-left text-[11px] font-semibold transition flex items-center gap-2 cursor-pointer ${
                      selected
                        ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-900 dark:text-white ring-2 ring-indigo-500"
                        : "bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-lg bg-gradient-to-r ${preset.value} flex items-center justify-center text-white shrink-0 shadow-2xs`}
                    >
                      {selected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="truncate">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* รายละเอียด / สิ่งอำนวยความสะดวก */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              รายละเอียด / สิ่งอำนวยความสะดวกภายในห้อง
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="เช่น มีจอ LED ขนาดใหญ่ ไมโครโฟนไร้สาย 4 ตัว ระบบ Video Conference"
              className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCancelModal}
              disabled={isSubmitting || isUploading}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-105 shadow-lg shadow-indigo-600/25 transition cursor-pointer disabled:opacity-60"
            >
              {isSubmitting
                ? "กำลังบันทึก..."
                : editingRoom
                  ? "บันทึกการแก้ไข"
                  : "เพิ่มห้องประชุม"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

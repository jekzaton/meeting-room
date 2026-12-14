"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  X,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Users,
  MapPin,
  CheckCircle2,
  Images,
} from "lucide-react";

interface RoomImageLightboxModalProps {
  roomName: string;
  roomCode?: string;
  capacity?: number;
  location?: string;
  description?: string | null;
  images: string[];
  activeIndex: number;
  isSelected?: boolean;
  onSelectRoom?: () => void;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function RoomImageLightboxModal({
  roomName,
  roomCode,
  capacity,
  location,
  description,
  images,
  activeIndex,
  isSelected = false,
  onSelectRoom,
  onClose,
  onChangeIndex,
}: RoomImageLightboxModalProps) {
  const isMounted = useIsMounted();
  const total = images.length;
  const safeIdx = total > 0 ? ((activeIndex % total) + total) % total : 0;

  // รองรับปุ่มคีย์บอร์ด Esc, ลูกศรซ้าย-ขวา และล็อก Scroll พื้นหลังขณะเปิด Modal
  useEffect(() => {
    if (total === 0) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && total > 1) {
        onChangeIndex(safeIdx - 1);
      } else if (e.key === "ArrowRight" && total > 1) {
        onChangeIndex(safeIdx + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [total, safeIdx, onClose, onChangeIndex]);

  if (!isMounted || total === 0) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`รูปภาพห้องประชุม ${roomName}`}
      className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-[0_32px_80px_-15px_rgba(0,0,0,0.65)] overflow-hidden transition-all duration-200 scale-100 opacity-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gradient Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 shrink-0" />

        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#090D16] via-[#1E1B4B] to-[#0F2942] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {roomCode && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-xs font-bold font-mono bg-white/15 text-cyan-200 ring-1 ring-white/20">
                  <DoorOpen className="w-3.5 h-3.5" />
                  <span>{roomCode}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xl text-xs font-semibold bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/25">
                <Images className="w-3.5 h-3.5" />
                <span>
                  รูปที่ {safeIdx + 1} จาก {total} รูป
                </span>
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold truncate">
              {roomName}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างรูปภาพ"
            className="p-2 rounded-2xl bg-white/10 hover:bg-white/25 text-white ring-1 ring-white/15 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body (พอดีกลางจอ) */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Main Image Showcase */}
          <div className="relative aspect-[16/9] max-h-[46dvh] w-full rounded-2xl overflow-hidden bg-slate-950 ring-1 ring-slate-200/80 dark:ring-white/10 shadow-inner">
            <Image
              src={images[safeIdx]}
              alt={`${roomName} - รูปที่ ${safeIdx + 1}`}
              fill
              sizes="(max-width: 1024px) 100vw, 768px"
              unoptimized
              className="object-contain"
            />

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onChangeIndex(safeIdx - 1)}
                  aria-label="รูปก่อนหน้า"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white backdrop-blur-xs ring-1 ring-white/20 transition cursor-pointer z-10"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => onChangeIndex(safeIdx + 1)}
                  aria-label="รูปถัดไป"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white backdrop-blur-xs ring-1 ring-white/20 transition cursor-pointer z-10"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {total > 1 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
              {images.map((src, idx) => (
                <button
                  type="button"
                  key={src + idx}
                  onClick={() => onChangeIndex(idx)}
                  className={`relative w-16 h-11 rounded-xl overflow-hidden transition cursor-pointer shrink-0 ${
                    idx === safeIdx
                      ? "ring-2 ring-indigo-600 dark:ring-cyan-400 scale-105 opacity-100 shadow-md"
                      : "opacity-55 hover:opacity-95 ring-1 ring-slate-200 dark:ring-white/15"
                  }`}
                >
                  <Image
                    src={src}
                    alt={`ภาพย่อ ${idx + 1}`}
                    fill
                    sizes="64px"
                    unoptimized
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Room Info & Action Footer */}
          <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                {typeof capacity === "number" && (
                  <span className="inline-flex items-center gap-1.5 font-bold text-indigo-700 dark:text-cyan-300">
                    <Users className="w-4 h-4" />
                    <span>รองรับ {capacity} ที่นั่ง</span>
                  </span>
                )}
                {location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{location}</span>
                  </span>
                )}
              </div>
              {description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>

              {onSelectRoom && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoom();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-md shadow-indigo-500/25 transition cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isSelected
                      ? "เลือกห้องประชุมนี้แล้ว"
                      : "เลือกห้องประชุมนี้"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

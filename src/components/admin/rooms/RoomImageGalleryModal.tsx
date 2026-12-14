"use client";

import { useState } from "react";
import { X, ChevronLeft, ChevronRight, Images } from "lucide-react";
import type { RoomRecord } from "./types";

interface RoomImageGalleryModalProps {
  room: RoomRecord | null;
  initialIndex?: number;
  onClose: () => void;
}

export default function RoomImageGalleryModal({
  room,
  initialIndex = 0,
  onClose,
}: RoomImageGalleryModalProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  if (!room || room.images.length === 0) return null;

  const total = room.images.length;
  const safeIndex = activeIndex >= total ? 0 : activeIndex;

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-3xl bg-slate-900 ring-1 ring-white/15 shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Images className="w-4 h-4 text-cyan-300 shrink-0" />
            <h3 className="font-bold text-sm sm:text-base truncate">
              {room.code} • {room.name}
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-cyan-200 shrink-0">
              รูปที่ {safeIndex + 1} / {total}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Image Stage */}
        <div className="relative bg-black/60 h-[340px] sm:h-[460px] flex items-center justify-center select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${basePath}${room.images[safeIndex]}`}
            alt={`${room.name} รูปที่ ${safeIndex + 1}`}
            className="max-h-full max-w-full object-contain"
          />

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 p-2.5 rounded-2xl bg-slate-900/80 hover:bg-indigo-600 text-white ring-1 ring-white/20 transition cursor-pointer"
                aria-label="รูปก่อนหน้า"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 p-2.5 rounded-2xl bg-slate-900/80 hover:bg-indigo-600 text-white ring-1 ring-white/20 transition cursor-pointer"
                aria-label="รูปถัดไป"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail Strip */}
        {total > 1 && (
          <div className="p-4 bg-white/5 border-t border-white/10 flex items-center gap-2.5 overflow-x-auto">
            {room.images.map((imgUrl, idx) => (
              <button
                type="button"
                key={imgUrl}
                onClick={() => setActiveIndex(idx)}
                className={`w-16 h-12 rounded-xl overflow-hidden shrink-0 transition cursor-pointer ${
                  idx === safeIndex
                    ? "ring-2 ring-cyan-400 scale-105 opacity-100"
                    : "opacity-55 hover:opacity-90 ring-1 ring-white/15"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${basePath}${imgUrl}`}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Users,
  MapPin,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ImageOff,
  CalendarX2,
  Sparkles,
  Search,
  RefreshCw,
} from "lucide-react";
import RoomImageLightboxModal from "./RoomImageLightboxModal";
import type { BookingRoomItem } from "./types";

interface AvailableRoomSelectorProps {
  availableRooms: BookingRoomItem[];
  busyRoomsCount: number;
  selectedRoomId: string;
  hasSearched: boolean;
  isDirtySinceSearch: boolean;
  onSelectRoom: (roomId: string) => void;
  onTriggerSearch: () => void;
}

export default function AvailableRoomSelector({
  availableRooms,
  busyRoomsCount,
  selectedRoomId,
  hasSearched,
  isDirtySinceSearch,
  onSelectRoom,
  onTriggerSearch,
}: AvailableRoomSelectorProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

  const [imgIdxMap, setImgIdxMap] = useState<Record<string, number>>({});
  const [previewModal, setPreviewModal] = useState<{
    room: BookingRoomItem;
    images: string[];
    index: number;
  } | null>(null);

  const resolveImageSrc = (rawUrl: string) => {
    if (!rawUrl) return "";
    if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
      return rawUrl;
    }
    if (rawUrl.startsWith(basePath)) return rawUrl;
    return `${basePath}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
  };

  const handleCycleImage = (
    e: React.MouseEvent,
    roomId: string,
    total: number,
    delta: number,
  ) => {
    e.stopPropagation();
    setImgIdxMap((prev) => {
      const current = prev[roomId] ?? 0;
      return { ...prev, [roomId]: (current + delta + total) % total };
    });
  };

  const openRoomPhotoModal = (
    e: React.MouseEvent,
    room: BookingRoomItem,
    currentIdx: number,
  ) => {
    e.stopPropagation();
    const resolvedList = (room.images || [])
      .map(resolveImageSrc)
      .filter(Boolean);
    if (resolvedList.length === 0) return;
    setPreviewModal({
      room,
      images: resolvedList,
      index: currentIdx,
    });
  };

  return (
    <section className="rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] dark:shadow-[0_18px_45px_-15px_rgba(0,0,0,0.55)] overflow-hidden">
      <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

      <div className="p-5 sm:p-6 space-y-5">
        {/* Step Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-bold text-sm flex items-center justify-center shadow-sm shrink-0">
              2
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {hasSearched
                  ? `เลือกห้องประชุมที่ว่าง (${availableRooms.length} ห้อง)`
                  : "ผลการค้นหาห้องประชุมที่ว่าง"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasSearched ? (
                  <>
                    แสดงเฉพาะห้องประชุมที่ว่างตลอดช่วงวันที่และเวลาที่ค้นหา
                    {busyRoomsCount > 0 && (
                      <span className="text-amber-600 dark:text-amber-300 font-semibold">
                        {" "}
                        (ซ่อนห้องที่ไม่ว่าง {busyRoomsCount} ห้อง)
                      </span>
                    )}
                  </>
                ) : (
                  "กรุณาเลือกช่วงวันที่และเวลาด้านบน แล้วกดปุ่มค้นหาห้องประชุมที่ว่าง"
                )}
              </p>
            </div>
          </div>

          {hasSearched && (
            <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/25">
              <Sparkles className="w-3.5 h-3.5" />
              <span>คลิกรูปหรือปุ่มขยายเพื่อเปิดดูรูปห้องประชุม</span>
            </span>
          )}
        </div>

        {/* แถบแจ้งเตือนหากมีการเปลี่ยนวัน/เวลาหลังจากค้นหาไปแล้ว */}
        {hasSearched && isDirtySinceSearch && (
          <div className="p-3.5 rounded-2xl bg-amber-50/90 dark:bg-amber-500/15 border border-amber-300/80 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">
              คุณมีการเปลี่ยนแปลงช่วงวันที่หรือเวลา
              กรุณากดค้นหาอีกครั้งเพื่ออัปเดตรายการห้องว่างล่าสุด
            </p>
            <button
              type="button"
              onClick={onTriggerSearch}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>ค้นหาใหม่</span>
            </button>
          </div>
        )}

        {/* State 1: ยังไม่ได้กดค้นหา */}
        {!hasSearched ? (
          <div className="text-center py-14 px-4 rounded-3xl bg-gradient-to-b from-slate-50/90 to-indigo-50/40 dark:from-slate-800/50 dark:to-indigo-950/20 border border-dashed border-indigo-200 dark:border-indigo-500/25 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-cyan-400 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">
                พร้อมตรวจสอบห้องประชุมว่างสำหรับคุณ
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                เลือกช่วงวันที่และช่วงเวลาในขั้นตอนที่ 1 ด้านบนให้เรียบร้อย
                จากนั้นกดปุ่ม{" "}
                <strong className="text-indigo-600 dark:text-cyan-300">
                  &ldquo;ค้นหาห้องประชุมที่ว่าง&rdquo;
                </strong>{" "}
                เพื่อดูห้องที่ว่างพร้อมรูปภาพประกอบ
              </p>
            </div>
          </div>
        ) : availableRooms.length === 0 ? (
          /* State 2: ค้นหาแล้วแต่ไม่มีห้องว่าง */
          <div className="text-center py-14 px-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/25 border border-dashed border-rose-200 dark:border-rose-500/30">
            <CalendarX2 className="w-11 h-11 text-rose-400 mx-auto mb-2.5" />
            <p className="text-sm font-bold text-rose-800 dark:text-rose-200">
              ไม่มีห้องประชุมว่างในช่วงวันที่และเวลาที่คุณค้นหา
            </p>
            <p className="text-xs text-rose-600/80 dark:text-rose-300/80 mt-1">
              ลองปรับช่วงเวลา (เช่น แยกจองช่วงเช้า 08:30–12:00 หรือช่วงบ่าย
              13:00–16:30) แล้วกดค้นหาใหม่อีกครั้ง
            </p>
          </div>
        ) : (
          /* State 3: แสดงการ์ดห้องประชุมที่ว่างพร้อมรูปภาพ */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableRooms.map((room) => {
              const isSelected = room.id === selectedRoomId;
              const images = room.images || [];
              const currentIdx =
                images.length > 0
                  ? (imgIdxMap[room.id] ?? 0) % images.length
                  : 0;
              const currentImgUrl =
                images.length > 0 ? resolveImageSrc(images[currentIdx]) : "";

              return (
                <div
                  key={room.id}
                  onClick={() => onSelectRoom(room.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectRoom(room.id);
                    }
                  }}
                  className={`group rounded-3xl overflow-hidden transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-50/60 dark:bg-indigo-950/40 ring-2 ring-indigo-600 dark:ring-cyan-400 shadow-lg shadow-indigo-500/15"
                      : "bg-slate-50/70 dark:bg-slate-800/60 ring-1 ring-slate-200/90 dark:ring-white/10 hover:ring-indigo-400/60 dark:hover:ring-cyan-400/50 hover:shadow-md"
                  }`}
                >
                  <div>
                    {/* คลิกรูปภาพหรือปุ่มขยายมุมขวาบน -> เปิด Modal โชว์รูปห้องประชุม */}
                    <div
                      onClick={(e) => openRoomPhotoModal(e, room, currentIdx)}
                      title={
                        images.length > 0
                          ? "คลิกเพื่อเปิดดูรูปห้องประชุมขนาดใหญ่"
                          : undefined
                      }
                      className="relative aspect-[16/9] w-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                    >
                      {currentImgUrl ? (
                        <Image
                          src={currentImgUrl}
                          alt={room.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          unoptimized
                          className="object-cover group-hover:scale-105 transition-transform duration-500 dark:brightness-95"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${
                            room.colorTheme ||
                            "from-indigo-600 via-violet-600 to-cyan-600"
                          } flex flex-col items-center justify-center text-white/90 p-4`}
                        >
                          <ImageOff className="w-8 h-8 mb-1.5 opacity-80" />
                          <span className="text-xs font-semibold">
                            ยังไม่มีรูปภาพห้องประชุม
                          </span>
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/55 to-transparent" />

                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold font-mono bg-slate-900/75 backdrop-blur-md text-white ring-1 ring-white/20">
                          {room.code}
                        </span>
                        <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-emerald-500/90 backdrop-blur-md text-white shadow-xs">
                          ว่างพร้อมจอง
                        </span>
                      </div>

                      {/* ปุ่มขยายดูรูปห้องประชุมใน Modal Popup */}
                      {images.length > 0 && (
                        <button
                          type="button"
                          onClick={(e) =>
                            openRoomPhotoModal(e, room, currentIdx)
                          }
                          title="เปิดดูรูปห้องประชุม"
                          aria-label={`เปิดดูรูปห้องประชุม ${room.name}`}
                          className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-black/55 hover:bg-black/80 text-white text-[11px] font-semibold backdrop-blur-md ring-1 ring-white/25 transition cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">ดูรูป</span>
                        </button>
                      )}

                      {images.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={(e) =>
                              handleCycleImage(e, room.id, images.length, -1)
                            }
                            aria-label="รูปก่อนหน้า"
                            className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-xs transition cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) =>
                              handleCycleImage(e, room.id, images.length, 1)
                            }
                            aria-label="รูปถัดไป"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-xs transition cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5">
                            {images.map((_, dotIdx) => (
                              <span
                                key={dotIdx}
                                className={`h-1.5 rounded-full transition-all ${
                                  dotIdx === currentIdx
                                    ? "w-5 bg-white shadow-xs"
                                    : "w-1.5 bg-white/55"
                                }`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="p-4 space-y-2">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-cyan-300 transition-colors line-clamp-1">
                        {room.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-cyan-300">
                          <Users className="w-3.5 h-3.5" />
                          <span>รองรับ {room.capacity} ที่นั่ง</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span className="truncate">{room.location}</span>
                        </span>
                      </div>

                      {room.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {room.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1">
                    <div
                      className={`w-full py-2.5 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        isSelected
                          ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-md shadow-indigo-500/25"
                          : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 ring-1 ring-slate-200/90 dark:ring-white/15 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/20 group-hover:text-indigo-700 dark:group-hover:text-cyan-300"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {isSelected
                          ? "เลือกห้องประชุมนี้แล้ว"
                          : "เลือกห้องประชุมนี้"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Popup แสดงรูปห้องประชุมขนาดใหญ่ + ปุ่มเลือกห้องประชุม */}
      {previewModal && (
        <RoomImageLightboxModal
          roomName={previewModal.room.name}
          roomCode={previewModal.room.code}
          capacity={previewModal.room.capacity}
          location={previewModal.room.location}
          description={previewModal.room.description}
          images={previewModal.images}
          activeIndex={previewModal.index}
          isSelected={previewModal.room.id === selectedRoomId}
          onSelectRoom={() => onSelectRoom(previewModal.room.id)}
          onClose={() => setPreviewModal(null)}
          onChangeIndex={(nextIndex) =>
            setPreviewModal((prev) =>
              prev ? { ...prev, index: nextIndex } : null,
            )
          }
        />
      )}
    </section>
  );
}

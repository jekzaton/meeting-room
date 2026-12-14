"use client";

import Link from "next/link";
import { DoorOpen, MapPin, Users, CalendarPlus } from "lucide-react";
import type { Room, Booking } from "@/types/meeting";

interface RoomStatusGridProps {
  rooms: Room[];
  selectedRoom: string;
  onSelectRoom: (roomId: string) => void;
  liveStatusMap: Record<string, { inUse: boolean; currentMeeting?: Booking }>;
}

export default function RoomStatusGrid({
  rooms,
  selectedRoom,
  onSelectRoom,
  liveStatusMap,
}: RoomStatusGridProps) {
  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <section>
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-cyan-500 shadow-xs" />
          <h2 className="text-sm font-bold text-slate-800">
            สถานะห้องประชุมเรียลไทม์ ({rooms.length} ห้อง)
          </h2>
        </div>
        {selectedRoom !== "ALL" && (
          <button
            type="button"
            onClick={() => onSelectRoom("ALL")}
            className="text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-3.5 py-1 rounded-full shadow-xs hover:brightness-105 transition cursor-pointer"
          >
            แสดงทุกห้อง
          </button>
        )}
      </div>

      {rooms.length === 0 ? (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-white via-indigo-50/30 to-cyan-50/30 ring-1 ring-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-md shrink-0">
              <DoorOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">
                ยังไม่มีข้อมูลห้องประชุมในฐานข้อมูล
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                เข้าสู่ระบบหลังบ้านเพื่อเพิ่มห้องประชุม หรือรันคำสั่ง{" "}
                <code className="px-1.5 py-0.5 rounded bg-white text-indigo-700 ring-1 ring-slate-200 font-mono">
                  npx prisma db seed
                </code>{" "}
                เพื่อเพิ่มข้อมูลตัวอย่าง
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-105 shadow-md transition"
          >
            <CalendarPlus className="w-4 h-4" />
            เข้าสู่ระบบเพื่อจัดการห้อง
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rooms.map((room) => {
            const isSelected = selectedRoom === room.id;
            const live = liveStatusMap[room.id];
            const ribbonGradient =
              room.colorTheme || "from-indigo-600 via-violet-600 to-cyan-600";

            return (
              <button
                type="button"
                key={room.id}
                onClick={() => onSelectRoom(isSelected ? "ALL" : room.id)}
                className={`group text-left p-5 rounded-3xl transition-all duration-200 cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? "bg-white ring-2 ring-indigo-600 shadow-xl shadow-indigo-500/15 -translate-y-1"
                    : "bg-white/95 hover:bg-white ring-1 ring-slate-900/5 hover:ring-indigo-300 shadow-[0_6px_24px_-10px_rgba(15,23,42,0.07)] hover:shadow-lg hover:-translate-y-0.5"
                }`}
              >
                <div
                  className={`h-1.5 w-full absolute top-0 left-0 bg-gradient-to-r ${ribbonGradient}`}
                />

                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                    {room.code}
                  </span>

                  {room.status === "MAINTENANCE" ? (
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                      ปิดปรับปรุง
                    </span>
                  ) : live?.inUse ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 ring-1 ring-rose-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                      กำลังประชุมอยู่
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      ว่างตอนนี้
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-sm text-slate-900 mt-3 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                  {room.name}
                </h3>

                {live?.inUse && live.currentMeeting ? (
                  <p className="text-[11px] text-rose-600 mt-1 truncate">
                    ถึง {formatTime(live.currentMeeting.endTime)} น. •{" "}
                    {live.currentMeeting.title}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-1 truncate">
                    {room.location}
                  </p>
                )}

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{room.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0 font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg">
                    <Users className="w-3.5 h-3.5 text-indigo-500" />
                    {room.capacity}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

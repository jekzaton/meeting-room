"use client";

import {
  DoorOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  Hourglass,
  RefreshCw,
} from "lucide-react";

interface BookingHeroStatsProps {
  totalRooms: number;
  todayCount: number;
  approvedCount: number;
  pendingCount: number;
  lastUpdatedText: string;
  isSyncing: boolean;
  onSync: () => void;
}

export default function BookingHeroStats({
  totalRooms,
  todayCount,
  approvedCount,
  pendingCount,
  lastUpdatedText,
  isSyncing,
  onSync,
}: BookingHeroStatsProps) {
  const stats = [
    {
      label: "ห้องประชุมทั้งหมด",
      value: totalRooms,
      unit: "ห้อง",
      icon: DoorOpen,
      gradient: "from-indigo-600 via-violet-600 to-purple-600",
      softBg: "from-indigo-50/90 via-white to-white",
      borderHover: "hover:ring-indigo-300",
    },
    {
      label: "การประชุมวันนี้",
      value: todayCount,
      unit: "รายการ",
      icon: CalendarIcon,
      gradient: "from-cyan-500 via-sky-500 to-blue-600",
      softBg: "from-cyan-50/90 via-white to-white",
      borderHover: "hover:ring-cyan-300",
    },
    {
      label: "อนุมัติใช้งานแล้ว",
      value: approvedCount,
      unit: "รายการ",
      icon: CheckCircle2,
      gradient: "from-emerald-500 via-teal-500 to-cyan-600",
      softBg: "from-emerald-50/90 via-white to-white",
      borderHover: "hover:ring-emerald-300",
    },
    {
      label: "รอพิจารณาอนุมัติ",
      value: pendingCount,
      unit: "รายการ",
      icon: Hourglass,
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      softBg: "from-amber-50/90 via-white to-white",
      borderHover: "hover:ring-amber-300",
    },
  ];

  return (
    <section className="space-y-4">
      {/* Executive Gradient Hero Banner */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#0B1120] via-[#1E1B4B] to-[#0F172A] text-white shadow-[0_24px_60px_-15px_rgba(30,27,75,0.45)] ring-1 ring-white/15 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-gradient-to-br from-indigo-500/35 via-violet-500/25 to-cyan-400/25 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-64 h-64 rounded-full bg-gradient-to-tr from-cyan-500/20 to-indigo-500/10 blur-3xl" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-medium mb-3 ring-1 ring-white/15 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span>Live Schedule • อัปเดตอัตโนมัติทุก 30 วินาที</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
            ตารางการใช้ห้องประชุมและสถานะห้องว่าง
          </h2>
          <p className="text-xs sm:text-sm text-indigo-200/90 mt-1.5">
            {lastUpdatedText ? (
              <>
                ข้อมูลล่าสุดเวลา{" "}
                <strong className="text-white font-semibold">
                  {lastUpdatedText} น.
                </strong>{" "}
                •{" "}
              </>
            ) : null}
            คลิกเลือกวันที่บนปฏิทินหรือเลือกห้องประชุมเพื่อกรองรายการ
          </p>
        </div>

        <button
          type="button"
          onClick={onSync}
          disabled={isSyncing}
          className="relative z-10 self-start sm:self-center inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-semibold bg-gradient-to-r from-white/15 to-white/10 hover:from-indigo-500/40 hover:to-cyan-500/40 text-white ring-1 ring-white/25 backdrop-blur-md shadow-lg transition-all cursor-pointer disabled:opacity-60"
        >
          <RefreshCw
            className={`w-4 h-4 text-cyan-300 ${isSyncing ? "animate-spin" : ""}`}
          />
          <span>{isSyncing ? "กำลังซิงค์ข้อมูล..." : "อัปเดตข้อมูลทันที"}</span>
        </button>
      </div>

      {/* 4 Bento KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`group p-5 rounded-3xl bg-gradient-to-br ${stat.softBg} ring-1 ring-slate-900/5 ${stat.borderHover} shadow-[0_8px_28px_-12px_rgba(15,23,42,0.08)] hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-between`}
            >
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                    {stat.value}
                  </span>
                  <span className="text-xs text-slate-400">{stat.unit}</span>
                </div>
              </div>
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg shadow-slate-900/10 flex items-center justify-center group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

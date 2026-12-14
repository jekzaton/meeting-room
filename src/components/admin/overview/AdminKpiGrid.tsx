"use client";

import Link from "next/link";
import {
  Hourglass,
  CheckCircle2,
  DoorOpen,
  MonitorSpeaker,
} from "lucide-react";
import type { AdminDashboardStats } from "./types";

interface AdminKpiGridProps {
  stats: AdminDashboardStats;
}

export default function AdminKpiGrid({ stats }: AdminKpiGridProps) {
  const kpiCards = [
    {
      label: "รายการรออนุมัติ",
      value: stats.pendingBookings,
      unit: "รายการ",
      href: "/admin/bookings",
      icon: Hourglass,
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      cardSurface:
        "from-amber-50/90 via-white to-white dark:from-amber-950/25 dark:via-slate-900/90 dark:to-slate-900/90",
      borderHover: "hover:ring-amber-300 dark:hover:ring-amber-500/40",
    },
    {
      label: "อนุมัติแล้วทั้งหมด",
      value: stats.approvedBookings,
      unit: "รายการ",
      href: "/admin/bookings",
      icon: CheckCircle2,
      gradient: "from-emerald-500 via-teal-500 to-cyan-600",
      cardSurface:
        "from-emerald-50/90 via-white to-white dark:from-emerald-950/25 dark:via-slate-900/90 dark:to-slate-900/90",
      borderHover: "hover:ring-emerald-300 dark:hover:ring-emerald-500/40",
    },
    {
      label: "ห้องประชุมพร้อมใช้",
      value: `${stats.availableRooms}/${stats.totalRooms}`,
      unit: "ห้อง",
      href: "/admin/rooms",
      icon: DoorOpen,
      gradient: "from-indigo-600 via-violet-600 to-purple-600",
      cardSurface:
        "from-indigo-50/90 via-white to-white dark:from-indigo-950/30 dark:via-slate-900/90 dark:to-slate-900/90",
      borderHover: "hover:ring-indigo-300 dark:hover:ring-indigo-500/40",
    },
    {
      label: "อุปกรณ์โสตฯ ในระบบ",
      value: stats.totalEquipments,
      unit: "รายการ",
      href: "/admin/equipment",
      icon: MonitorSpeaker,
      gradient: "from-cyan-500 via-sky-500 to-blue-600",
      cardSurface:
        "from-cyan-50/90 via-white to-white dark:from-cyan-950/25 dark:via-slate-900/90 dark:to-slate-900/90",
      borderHover: "hover:ring-cyan-300 dark:hover:ring-cyan-500/40",
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpiCards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.label}
            href={card.href}
            className={`group p-5 rounded-3xl bg-gradient-to-br ${card.cardSurface} ring-1 ring-slate-900/5 dark:ring-white/10 ${card.borderHover} shadow-[0_8px_28px_-12px_rgba(15,23,42,0.08)] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)] hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3`}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                {card.label}
              </p>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {card.value}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {card.unit}
                </span>
              </div>
            </div>

            <div
              className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-md flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
            >
              <Icon className="w-5 h-5" />
            </div>
          </Link>
        );
      })}
    </section>
  );
}

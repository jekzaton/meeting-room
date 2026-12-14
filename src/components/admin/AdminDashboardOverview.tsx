"use client";

import type { AdminDashboardOverviewProps } from "./overview/types";
import AdminWelcomeBanner from "./overview/AdminWelcomeBanner";
import AdminKpiGrid from "./overview/AdminKpiGrid";
import PendingApprovalsCard from "./overview/PendingApprovalsCard";
import RecentApprovedCard from "./overview/RecentApprovedCard";
import RoomsQuickStatusCard from "./overview/RoomsQuickStatusCard";

export default function AdminDashboardOverview({
  userName,
  isAdmin,
  stats,
  pendingList,
  upcomingList,
  rooms,
}: AdminDashboardOverviewProps) {
  return (
    <div className="space-y-7">
      {/* 1. Executive Welcome Banner */}
      <AdminWelcomeBanner
        userName={userName}
        isAdmin={isAdmin}
        todayBookings={stats.todayBookings}
        totalUsers={stats.totalUsers}
      />

      {/* 2. 4 Bento KPI Cards */}
      <AdminKpiGrid stats={stats} />

      {/* 3. Main Workspace Grid (7 คอลัมน์ซ้าย + 5 คอลัมน์ขวา) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <PendingApprovalsCard
            totalPending={stats.pendingBookings}
            pendingList={pendingList}
          />
          <RecentApprovedCard upcomingList={upcomingList} />
        </div>

        <RoomsQuickStatusCard rooms={rooms} />
      </div>
    </div>
  );
}

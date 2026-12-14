"use client";

import { useState, useSyncExternalStore, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  DoorOpen,
  MonitorSpeaker,
  Users,
  UserCog,
  Building2,
  Briefcase,
  BookOpenCheck,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  FilePen,
  CalendarDays,
  CalendarCog,
  Send,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

import lghosLogo from "../../../public/images/logo/lghos.png";

interface SidebarProps {
  userName?: string | null;
  accountTable?: string;
}

interface SubMenuItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface MenuItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  children?: SubMenuItem[];
}

const MENU_GROUPS: { title: string; items: MenuItem[] }[] = [
  {
    title: "เมนูหลัก",
    items: [
      {
        href: "/admin",
        label: "ภาพรวมและปฏิทิน",
        icon: CalendarDays,
      },
      {
        href: "/admin/bookings",
        label: "จองห้องประชุม",
        icon: FilePen,
      },
    ],
  },
  {
    title: "การจัดการระบบ",
    items: [
      {
        href: "/admin/manageBooking",
        label: "จัดการรายการจอง",
        icon: CalendarCog,
        adminOnly: true,
      },
      {
        href: "/admin/rooms",
        label: "จัดการห้องประชุม",
        icon: DoorOpen,
        adminOnly: true,
      },
      {
        href: "/admin/equipment",
        label: "จัดการอุปกรณ์",
        icon: MonitorSpeaker,
        adminOnly: true,
      },
      {
        href: "/admin/users",
        label: "จัดการผู้ใช้งาน",
        icon: Users,
        adminOnly: true,
        children: [
          {
            href: "/admin/users",
            label: "จัดการผู้ใช้งาน",
            icon: UserCog,
          },
          {
            href: "/admin/users/departments",
            label: "จัดการแผนก",
            icon: Building2,
          },
          {
            href: "/admin/users/positions",
            label: "จัดการตำแหน่ง",
            icon: Briefcase,
          },
        ],
      },
      {
        href: "/admin/line",
        label: "ทอสอบ Line",
        icon: Send,
        adminOnly: true,
      },
    ],
  },
  {
    title: "เอกสารและระบบ",
    items: [
      {
        href: "/admin/meeting-guide",
        label: "คู่มือจองห้องประชุม",
        icon: BookOpenCheck,
      },
    ],
  },
];

// External Store สำหรับจำสถานะยุบ/ขยาย Sidebar
const SIDEBAR_STORAGE_KEY = "yth-admin-sidebar-collapsed";
const collapseListeners = new Set<() => void>();

function emitCollapseChange() {
  collapseListeners.forEach((l) => l());
}

function subscribeCollapse(callback: () => void) {
  collapseListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SIDEBAR_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    collapseListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getCollapseSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
}

function getCollapseServerSnapshot(): boolean {
  return false;
}

export default function Sidebar({ userName, accountTable }: SidebarProps) {
  const pathname = usePathname();
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  const [mobileOpen, setMobileOpen] = useState(false);
<<<<<<< HEAD
  const [isLoggingOut, setIsLoggingOut] = useState(false);
=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  const { theme, toggleTheme } = useTheme();

  // เปิดซับเมนูอัตโนมัติเมื่ออยู่ในหน้า /admin/users/*
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => ({
    "/admin/users": pathname.startsWith("/admin/users"),
  }));

  const collapsed = useSyncExternalStore(
    subscribeCollapse,
    getCollapseSnapshot,
    getCollapseServerSnapshot,
  );

  const toggleCollapse = useCallback(() => {
    const next = !getCollapseSnapshot();
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    emitCollapseChange();
  }, []);

  const expandSidebar = useCallback(() => {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, "false");
    emitCollapseChange();
  }, []);

  const toggleSubMenu = (href: string) => {
    if (collapsed) {
      expandSidebar();
      setOpenMenus((prev) => ({ ...prev, [href]: true }));
      return;
    }
    setOpenMenus((prev) => ({ ...prev, [href]: !prev[href] }));
  };

<<<<<<< HEAD
  // ออกจากระบบโดยยึด Origin ปัจจุบันอัตโนมัติ (รองรับทั้ง Localhost, LAN IP และ Domain จริง)
  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await signOut({ redirect: false });
    } finally {
      window.location.assign(`${window.location.origin}${basePath}/`);
    }
  };

=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  const isAdmin = accountTable === "ADMIN";
  const displayName = userName || "Administrator";
  const avatarInitial = displayName.trim().charAt(0).toUpperCase();

  return (
    <>
      {/* Mobile Floating Menu Button */}
      <div className="lg:hidden fixed top-3.5 left-3.5 z-40">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="p-2.5 rounded-2xl bg-slate-900/90 dark:bg-slate-800/90 backdrop-blur-md text-white shadow-lg ring-1 ring-white/15 hover:bg-indigo-900 transition cursor-pointer"
          aria-label="เปิดเมนูหลังบ้าน"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-xs transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-20 h-dvh shrink-0 flex flex-col justify-between bg-gradient-to-b from-[#090D16] via-[#111936] to-[#0A0F1D] dark:from-[#05070D] dark:via-[#0B1022] dark:to-[#04060B] text-white border-r border-white/10 shadow-[8px_0_40px_-15px_rgba(15,23,42,0.55)] transition-all duration-300 ease-out overflow-x-hidden ${
          collapsed ? "w-72 lg:w-[86px]" : "w-72"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Ambient Glow */}
        <div className="pointer-events-none absolute -top-20 -left-20 w-60 h-60 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-24 -right-20 w-52 h-52 rounded-full bg-cyan-500/15 blur-3xl" />

        {/* ส่วนบน: Brand Header + Navigation */}
        <div
          className={`relative z-10 flex-1 overflow-y-auto overflow-x-hidden ${
            collapsed ? "p-4 lg:px-3 lg:py-5" : "p-5"
          }`}
        >
          {/* Brand Lockup */}
          <div
            className={`flex items-center pb-5 mb-5 border-b border-white/10 ${
              collapsed
                ? "justify-between lg:flex-col lg:gap-3"
                : "justify-between gap-2"
            }`}
          >
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              title="Smart Meeting Room • โรงพยาบาลยางตลาด"
              className="group flex items-center gap-3 min-w-0"
            >
              <div className="w-11 h-11 rounded-2xl bg-white p-1.5 shadow-md ring-1 ring-white/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Image
                  src={lghosLogo}
                  alt="โลโก้โรงพยาบาลยางตลาด"
                  width={36}
                  height={36}
                  priority
                  className="w-full h-full object-contain"
                />
              </div>

              <div
                className={`min-w-0 transition-all duration-200 ${
                  collapsed ? "lg:hidden" : "block"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm tracking-tight text-white truncate">
                    Smart Meeting
                  </span>
                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-400/30">
                    v1.0
                  </span>
                </div>
                <p className="text-[11px] text-indigo-200/80 font-medium truncate mt-0.5">
                  โรงพยาบาลยางตลาด
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={toggleCollapse}
              title={collapsed ? "ขยายแถบเมนูด้านข้าง" : "ยุบแถบเมนูด้านข้าง"}
              aria-label={collapsed ? "ขยายแถบเมนู" : "ยุบแถบเมนู"}
              className="hidden lg:flex w-8 h-8 rounded-xl bg-white/6 hover:bg-white/15 ring-1 ring-white/12 items-center justify-center text-indigo-200 hover:text-cyan-300 transition-all cursor-pointer shrink-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="ปิดเมนู"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Grouped Menu Navigation */}
          <nav className="space-y-5">
            {MENU_GROUPS.map((group) => {
              const visibleItems = group.items.filter(
                (item) => !item.adminOnly || isAdmin,
              );
              if (visibleItems.length === 0) return null;

              return (
                <div key={group.title}>
                  {collapsed ? (
                    <>
                      <p className="lg:hidden px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-indigo-300/60">
                        {group.title}
                      </p>
                      <div className="hidden lg:block mx-auto mb-2.5 w-6 h-px bg-white/12" />
                    </>
                  ) : (
                    <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-indigo-300/60">
                      {group.title}
                    </p>
                  )}

                  <div className="space-y-1.5">
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const hasChildren = Boolean(item.children?.length);
                      const isGroupActive = hasChildren
                        ? pathname === item.href ||
                          pathname.startsWith(`${item.href}/`)
                        : pathname === item.href;
                      const isExpanded = Boolean(
                        openMenus[item.href] ?? isGroupActive,
                      );

                      // กรณีเมนูที่มีซับย่อย (เช่น จัดการผู้ใช้งาน)
                      if (hasChildren && item.children) {
                        return (
                          <div key={item.href} className="space-y-1">
                            <button
                              type="button"
                              onClick={() => toggleSubMenu(item.href)}
                              title={collapsed ? item.label : undefined}
                              className={`group relative w-full flex items-center rounded-2xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                                collapsed
                                  ? "justify-between px-3.5 py-2.5 lg:justify-center lg:px-0 lg:py-2.5"
                                  : "justify-between px-3.5 py-2.5"
                              } ${
                                isGroupActive
                                  ? "bg-gradient-to-r from-indigo-600/90 via-violet-600/90 to-cyan-600/90 text-white shadow-lg shadow-indigo-600/25 ring-1 ring-white/25"
                                  : "text-slate-300/90 hover:bg-white/8 hover:text-white"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
                                    isGroupActive
                                      ? "bg-white/15 text-white"
                                      : "bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-cyan-300"
                                  }`}
                                >
                                  <Icon className="w-4 h-4" />
                                </div>
                                <span
                                  className={`truncate ${
                                    collapsed ? "lg:hidden" : "block"
                                  }`}
                                >
                                  {item.label}
                                </span>
                              </div>

                              <ChevronDown
                                className={`w-4 h-4 text-indigo-200 transition-transform duration-200 shrink-0 ${
                                  isExpanded ? "rotate-180" : ""
                                } ${collapsed ? "lg:hidden" : "block"}`}
                              />
                            </button>

                            {/* รายการซับย่อย (Submenu Tree) */}
                            {isExpanded && (
                              <div
                                className={`ml-5 pl-3 border-l border-indigo-400/25 space-y-1 pt-0.5 ${
                                  collapsed ? "lg:hidden" : "block"
                                }`}
                              >
                                {item.children.map((sub) => {
                                  const SubIcon = sub.icon;
                                  const isSubActive = pathname === sub.href;
                                  return (
                                    <Link
                                      key={sub.href}
                                      href={sub.href}
                                      onClick={() => setMobileOpen(false)}
                                      className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                                        isSubActive
                                          ? "bg-white/14 text-cyan-200 font-semibold ring-1 ring-cyan-400/30 shadow-xs"
                                          : "text-slate-300/80 hover:text-white hover:bg-white/7"
                                      }`}
                                    >
                                      <SubIcon
                                        className={`w-3.5 h-3.5 shrink-0 ${
                                          isSubActive
                                            ? "text-cyan-300"
                                            : "text-slate-400 group-hover:text-cyan-300"
                                        }`}
                                      />
                                      <span className="truncate">
                                        {sub.label}
                                      </span>
                                    </Link>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      }

                      // เมนูปกติทั่วไป
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          title={collapsed ? item.label : undefined}
                          className={`group relative flex items-center rounded-2xl text-sm font-medium transition-all duration-200 ${
                            collapsed
                              ? "gap-3 px-3.5 py-2.5 lg:justify-center lg:px-0 lg:py-2.5"
                              : "gap-3 px-3.5 py-2.5"
                          } ${
                            isGroupActive
                              ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-white/25"
                              : "text-slate-300/90 hover:bg-white/8 hover:text-white"
                          }`}
                        >
                          {isGroupActive && (
                            <span
                              className={`absolute left-1.5 w-1 h-5 rounded-full bg-cyan-200 shadow-[0_0_8px_#a5f3fc] ${
                                collapsed ? "lg:left-1" : ""
                              }`}
                            />
                          )}

                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
                              isGroupActive
                                ? "bg-white/15 text-white"
                                : "bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-cyan-300"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>

                          <span
                            className={`truncate ${
                              collapsed ? "lg:hidden" : "block"
                            }`}
                          >
                            {item.label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        {/* ส่วนล่าง: Unified Account + Theme Switcher + Logout Card */}
        <div
          className={`relative z-10 border-t border-white/10 bg-black/25 backdrop-blur-md ${
            collapsed ? "p-4 lg:p-3" : "p-4"
          }`}
        >
          <div
            className={`rounded-2xl bg-gradient-to-br from-white/9 via-white/5 to-transparent ring-1 ring-white/12 shadow-inner ${
              collapsed ? "p-3 lg:p-2 space-y-3 lg:space-y-2" : "p-3 space-y-3"
            }`}
          >
            <div
              className={`flex items-center ${
                collapsed
                  ? "justify-between gap-2.5 lg:flex-col lg:gap-2"
                  : "justify-between gap-2.5"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  title={`${displayName} (${isAdmin ? "ADMIN" : "USER"})`}
                  className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 flex items-center justify-center font-bold text-sm text-white shadow-md ring-1 ring-white/20 shrink-0"
                >
                  {avatarInitial}
                </div>

                <div className={`min-w-0 ${collapsed ? "lg:hidden" : "block"}`}>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-cyan-300">
                      <ShieldCheck className="w-3 h-3" />
                      {isAdmin ? "ADMIN" : "USER"}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-white truncate mt-0.5">
                    {displayName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                title={
                  theme === "dark"
                    ? "เปลี่ยนเป็นโหมดสว่าง (Light Mode)"
                    : "เปลี่ยนเป็นโหมดมืด (Dark Mode)"
                }
                aria-label="สลับโหมดแสงสว่าง"
                className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 ring-1 ring-white/15 flex items-center justify-center text-amber-300 dark:text-cyan-300 transition-all cursor-pointer shrink-0"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="h-px w-full bg-white/10" />

            <button
              type="button"
<<<<<<< HEAD
              onClick={handleLogout}
              disabled={isLoggingOut}
              title="ออกจากระบบ"
              className={`group w-full flex items-center justify-center gap-2 rounded-xl text-xs font-semibold text-rose-200 hover:text-white bg-gradient-to-r from-rose-500/15 via-rose-500/20 to-red-500/15 hover:from-rose-600 hover:to-red-600 ring-1 ring-rose-400/25 hover:ring-rose-400/50 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:pointer-events-none ${
=======
              onClick={() => signOut({ callbackUrl: `${basePath}/` })}
              title="ออกจากระบบ"
              className={`group w-full flex items-center justify-center gap-2 rounded-xl text-xs font-semibold text-rose-200 hover:text-white bg-gradient-to-r from-rose-500/15 via-rose-500/20 to-red-500/15 hover:from-rose-600 hover:to-red-600 ring-1 ring-rose-400/25 hover:ring-rose-400/50 transition-all duration-200 cursor-pointer ${
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
                collapsed ? "py-2 px-3 lg:px-0 lg:py-2" : "py-2 px-3"
              }`}
            >
              <LogOut className="w-3.5 h-3.5 text-rose-300 group-hover:text-white transition-colors shrink-0" />
              <span className={collapsed ? "lg:hidden" : "inline"}>
<<<<<<< HEAD
                {isLoggingOut ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
=======
                ออกจากระบบ
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
              </span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

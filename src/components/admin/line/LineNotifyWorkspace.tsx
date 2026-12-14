"use client";

import { useState, useMemo } from "react";
import {
  Send,
  KeyRound,
  CheckCircle2,
  XCircle,
  BellRing,
  Sparkles,
  Server,
  ShieldCheck,
  Database,
  DoorOpen,
  FileText,
  User,
  Building2,
  Phone,
  Users,
  ChevronDown,
  AlertTriangle,
} from "lucide-react";
import { apiClient } from "@/lib/axios";
import { notify } from "@/lib/toast";
import type { BookingFlexPayloadInput } from "@/lib/line-notify";
import LineKeyConfigModal from "./LineKeyConfigModal";
import LineFlexPreviewCard from "./LineFlexPreviewCard";
import type { LineNotifyConfigRecord, LineSampleBookingOption } from "./types";

export interface LineNotifyWorkspaceProps {
  initialConfig: LineNotifyConfigRecord;
  recentBookings: LineSampleBookingOption[];
  rooms: { id: string; code: string; name: string }[];
}

function maskSecret(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return "ยังไม่ได้ตั้งค่า";
  if (trimmed.length <= 8) return "••••••••";
  return `${trimmed.slice(0, 4)}••••••••${trimmed.slice(-4)}`;
}

export default function LineNotifyWorkspace({
  initialConfig,
  recentBookings,
  rooms,
}: LineNotifyWorkspaceProps) {
  const [config, setConfig] = useState<LineNotifyConfigRecord>(initialConfig);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isTogglingSwitch, setIsTogglingSwitch] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);

  // State สำหรับฟอร์มทดสอบส่งข้อความเข้ากลุ่ม LINE
  const [selectedBookingId, setSelectedBookingId] = useState<string>(
    recentBookings[0]?.id || "CUSTOM",
  );

  const defaultRoom = rooms[0] || {
    id: "room-1",
    code: "RM-101",
    name: "ห้องประชุมสุพรรณิการ์ (หอประชุมใหญ่)",
  };

  const [testTitle, setTestTitle] = useState(
    recentBookings[0]?.title || "ประชุมคณะกรรมการพัฒนาระบบคุณภาพโรงพยาบาล (HA)",
  );
  const [testRoomCode, setTestRoomCode] = useState(
    recentBookings[0]?.roomCode || defaultRoom.code,
  );
  const [testRoomName, setTestRoomName] = useState(
    recentBookings[0]?.roomName || defaultRoom.name,
  );
  const [testBookedBy, setTestBookedBy] = useState(
    recentBookings[0]?.bookedBy || "นพ.สมชาย ใจดี",
  );
  const [testDepartment, setTestDepartment] = useState(
    recentBookings[0]?.department || "ศูนย์เทคโนโลยีสารสนเทศ",
  );
  const [testInternalPhone, setTestInternalPhone] = useState(
    recentBookings[0]?.internalPhone || "110",
  );
  const [testAttendees, setTestAttendees] = useState<number>(
    recentBookings[0]?.attendees || 15,
  );
  const [testStatus, setTestStatus] = useState<"PENDING" | "APPROVED">(
    recentBookings[0]?.status || "PENDING",
  );
  const [testIsTestTag, setTestIsTestTag] = useState<boolean>(true);
  const [testStartIso, setTestStartIso] = useState<string>(
    () =>
      recentBookings[0]?.startTime ||
      new Date(Date.now() + 3600000).toISOString(),
  );
  const [testEndIso, setTestEndIso] = useState<string>(
    () =>
      recentBookings[0]?.endTime ||
      new Date(Date.now() + 3600000 * 3).toISOString(),
  );

  const hasValidKeys =
    Boolean(config.clientKey.trim()) && Boolean(config.secretKey.trim());

  const previewData: BookingFlexPayloadInput = useMemo(() => {
    const matchedBooking = recentBookings.find(
      (b) => b.id === selectedBookingId,
    );
    return {
      title: testTitle,
      roomCode: testRoomCode,
      roomName: testRoomName,
      startTime: testStartIso,
      endTime: testEndIso,
      attendees: testAttendees,
      bookedBy: testBookedBy,
      department: testDepartment,
      internalPhone: testInternalPhone,
      mobilePhone: matchedBooking?.mobilePhone ?? null,
      description: matchedBooking?.description ?? null,
      status: testStatus,
      isTest: testIsTestTag,
      equipments: matchedBooking?.equipments ?? [
        { name: "ชุดไมโครโฟนไร้สาย (คู่)", quantity: 1 },
      ],
    };
  }, [
    recentBookings,
    selectedBookingId,
    testTitle,
    testRoomCode,
    testRoomName,
    testStartIso,
    testEndIso,
    testAttendees,
    testBookedBy,
    testDepartment,
    testInternalPhone,
    testStatus,
    testIsTestTag,
  ]);

  const handleSelectSampleBooking = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    const found = recentBookings.find((b) => b.id === bookingId);
    if (!found) return;

    setTestTitle(found.title);
    setTestRoomCode(found.roomCode);
    setTestRoomName(found.roomName);
    setTestBookedBy(found.bookedBy);
    setTestDepartment(found.department || "");
    setTestInternalPhone(found.internalPhone || "");
    setTestAttendees(found.attendees);
    setTestStatus(found.status);
    setTestStartIso(found.startTime);
    setTestEndIso(found.endTime);
  };

  // บันทึก client-key & secret-key จาก Modal ลงฐานข้อมูล
  const handleSaveCredentials = async (payload: {
    name: string;
    endpointUrl: string;
    clientKey: string;
    secretKey: string;
  }) => {
    try {
      setIsSavingConfig(true);
      const { data } = await apiClient.put<LineNotifyConfigRecord>(
        "/admin/line/config",
        payload,
      );
      setConfig(data);
      setKeyModalOpen(false);
      notify.created({
        title: "บันทึก client-key และ secret-key แล้ว",
        description: "จัดเก็บข้อมูลการเชื่อมต่อลงฐานข้อมูลเรียบร้อยแล้ว",
      });
    } catch (err) {
      notify.error({
        title: "บันทึกการตั้งค่าไม่สำเร็จ",
        description:
          err instanceof Error
            ? err.message
            : "เกิดข้อผิดพลาดในการบันทึกข้อมูล",
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  // สลับสวิตช์เปิด/ปิดการส่งแจ้งเตือนอัตโนมัติ
  const handleToggleSetting = async (
    field: "isEnabled" | "notifyOnNewBooking",
  ) => {
    try {
      setIsTogglingSwitch(true);
      const nextVal = !config[field];
      const { data } = await apiClient.patch<LineNotifyConfigRecord>(
        "/admin/line/config",
        { [field]: nextVal },
      );
      setConfig(data);
      notify.updated({
        title: "อัปเดตการตั้งค่าแจ้งเตือนแล้ว",
        description: nextVal
          ? "เปิดใช้งานการแจ้งเตือนอัตโนมัติเรียบร้อย"
          : "ปิดการแจ้งเตือนชั่วคราวเรียบร้อย",
        toastId: `line-toggle-${field}`,
      });
    } catch (err) {
      notify.error({
        title: "อัปเดตสถานะไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเชื่อมต่อ",
      });
    } finally {
      setIsTogglingSwitch(false);
    }
  };

  // กดทดสอบส่งข้อมูลเข้ากลุ่ม LINE
  const handleSendTestMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasValidKeys) {
      setKeyModalOpen(true);
      notify.warning({
        title: "กรุณากรอก client-key และ secret-key ก่อน",
        description: "ระบุ Key ในหน้าต่างตั้งค่าเพื่อเชื่อมต่อ MorPromt2F API",
      });
      return;
    }

    try {
      setIsSendingTest(true);
      await apiClient.post("/admin/line/test", {
        ...previewData,
        startTime: testStartIso,
        endTime: testEndIso,
      });

      const { data: refreshedConfig } =
        await apiClient.get<LineNotifyConfigRecord>("/admin/line/config");
      setConfig(refreshedConfig);

      notify.success({
        title: "ส่งข้อมูลเข้ากลุ่ม LINE สำเร็จ!",
        description:
          "ส่ง Flex Message ไปยัง MorPromt2F API เรียบร้อยแล้ว กรุณาตรวจสอบในกลุ่ม LINE",
      });
    } catch (err) {
      const { data: refreshedConfig } = await apiClient
        .get<LineNotifyConfigRecord>("/admin/line/config")
        .catch(() => ({ data: config }));
      setConfig(refreshedConfig);

      notify.error({
        title: "ส่งข้อความทดสอบไม่สำเร็จ",
        description:
          err instanceof Error
            ? err.message
            : "ตรวจสอบ client-key / secret-key และลองใหม่อีกครั้ง",
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Executive Header Banner */}
      <section className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#090D16] via-[#064E3B] to-[#0F2942] dark:from-[#060912] dark:via-[#05382B] dark:to-[#091B2E] text-white shadow-[0_20px_50px_-15px_rgba(6,78,59,0.45)] ring-1 ring-white/15 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#06C755]/25 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-semibold mb-2.5 ring-1 ring-white/15">
              <Sparkles className="w-3.5 h-3.5 text-[#06C755]" />
              <span>MOPH MorPromt2F • LINE Group Notification</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-emerald-100 to-cyan-200 bg-clip-text text-transparent flex items-center gap-2.5">
              <BellRing className="w-6 h-6 text-[#06C755] shrink-0" />
              <span>ตั้งค่าและทดสอบแจ้งเตือน LINE กลุ่ม</span>
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/85 mt-1">
              ส่งแจ้งเตือนรายการจองห้องประชุมเข้ากลุ่ม LINE อัตโนมัติผ่าน
              MorPromt2F API และทดสอบส่ง Flex Message ได้ทันที
            </p>
          </div>

          <button
            type="button"
            onClick={() => setKeyModalOpen(true)}
            className="self-start lg:self-auto inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#06C755] via-emerald-600 to-teal-600 hover:brightness-110 shadow-lg shadow-emerald-950/50 ring-1 ring-white/25 transition cursor-pointer shrink-0"
          >
            <KeyRound className="w-4 h-4" />
            <span>ตั้งค่า client-key / secret-key</span>
          </button>
        </div>
      </section>

      {/* 2. API Credentials & Auto-Notify Status Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* การ์ดแสดงข้อมูล Key ที่เก็บในฐานข้อมูล */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                  {config.name}
                </h2>
                <p className="text-[11px] font-mono text-slate-500 dark:text-cyan-300 mt-0.5 flex items-center gap-1">
                  <Server className="w-3 h-3 shrink-0" />
                  <span className="truncate">POST {config.endpointUrl}</span>
                </p>
              </div>
            </div>

            {hasValidKeys ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-300/80 dark:ring-emerald-500/35 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>ตั้งค่า Key แล้ว</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-300/80 dark:ring-amber-500/35 shrink-0">
                <XCircle className="w-3.5 h-3.5" />
                <span>ยังไม่ระบุ Key</span>
              </span>
            )}
          </div>

          {/* Masked Keys Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/75 ring-1 ring-slate-200/80 dark:ring-white/10">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Header: client-key
              </span>
              <p className="text-xs sm:text-sm font-mono font-bold text-slate-800 dark:text-white mt-1 truncate">
                {maskSecret(config.clientKey)}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/75 ring-1 ring-slate-200/80 dark:ring-white/10">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Header: secret-key
              </span>
              <p className="text-xs sm:text-sm font-mono font-bold text-slate-800 dark:text-white mt-1 truncate">
                {maskSecret(config.secretKey)}
              </p>
            </div>
          </div>

          {/* แสดงข้อความ Error ล่าสุดหากการส่งรอบล่าสุดมีปัญหา */}
          {config.lastTestStatus === "ERROR" && config.lastTestMessage && (
            <div className="p-3 rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 ring-1 ring-rose-200/80 dark:ring-rose-500/30 flex items-start gap-2 text-[11px] text-rose-700 dark:text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <p className="line-clamp-2 break-all">{config.lastTestMessage}</p>
            </div>
          )}

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-slate-500 dark:text-slate-400">
              {config.lastTestedAt ? (
                <span>
                  ส่งล่าสุด:{" "}
                  <strong className="text-slate-700 dark:text-slate-200">
                    {new Date(config.lastTestedAt).toLocaleString("th-TH")}
                  </strong>{" "}
                  (
                  <span
                    className={
                      config.lastTestStatus === "SUCCESS"
                        ? "text-emerald-600 dark:text-emerald-400 font-bold"
                        : "text-rose-600 dark:text-rose-400 font-bold"
                    }
                  >
                    {config.lastTestStatus === "SUCCESS"
                      ? "สำเร็จ"
                      : "ไม่สำเร็จ"}
                  </span>
                  )
                </span>
              ) : (
                <span>ยังไม่มีประวัติการส่งข้อความ</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setKeyModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200 dark:ring-indigo-500/30 transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>แก้ไข client-key / secret-key</span>
            </button>
          </div>
        </div>

        {/* การ์ดสวิตช์เปิด-ปิดการแจ้งเตือนอัตโนมัติ */}
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                การทำงานอัตโนมัติ (Auto-Notify)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                ควบคุมการส่งข้อความแจ้งเตือนเข้ากลุ่ม LINE
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/75 ring-1 ring-slate-200/80 dark:ring-white/10 flex items-center justify-between gap-3 cursor-pointer select-none">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  เปิดใช้งานระบบส่งแจ้งเตือน LINE
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  สวิตช์หลักสำหรับเชื่อมต่อ MorPromt2F API
                </p>
              </div>
              <div className="relative inline-flex items-center shrink-0">
                <input
                  type="checkbox"
                  disabled={isTogglingSwitch}
                  checked={config.isEnabled}
                  onChange={() => handleToggleSetting("isEnabled")}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 rounded-full bg-slate-300 dark:bg-slate-700 peer-checked:bg-gradient-to-r peer-checked:from-[#06C755] peer-checked:to-teal-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow-xs after:transition-transform peer-checked:after:translate-x-5 peer-disabled:opacity-50" />
              </div>
            </label>

            <label
              className={`p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/75 ring-1 ring-slate-200/80 dark:ring-white/10 flex items-center justify-between gap-3 select-none transition-opacity ${
                !config.isEnabled
                  ? "opacity-55 cursor-not-allowed"
                  : "cursor-pointer"
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  ส่งเข้ากลุ่มทันทีเมื่อมีรายการจองเข้ามา
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  แจ้งเตือนอัตโนมัติทุกครั้งที่มีผู้จองห้องประชุมใหม่
                </p>
              </div>
              <div className="relative inline-flex items-center shrink-0">
                <input
                  type="checkbox"
                  disabled={isTogglingSwitch || !config.isEnabled}
                  checked={config.notifyOnNewBooking}
                  onChange={() => handleToggleSetting("notifyOnNewBooking")}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 rounded-full bg-slate-300 dark:bg-slate-700 peer-checked:bg-gradient-to-r peer-checked:from-[#06C755] peer-checked:to-teal-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow-xs after:transition-transform peer-checked:after:translate-x-5 peer-disabled:opacity-50" />
              </div>
            </label>
          </div>
        </div>
      </section>

      {/* 3. Main Split Workspace: ฟอร์มทดสอบส่ง (ซ้าย 6 คอลัมน์) + พรีวิว LINE Flex Message (ขวา 6 คอลัมน์) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ฟอร์มทดสอบส่งข้อมูลเข้ากลุ่ม LINE */}
        <form
          onSubmit={handleSendTestMessage}
          className="lg:col-span-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-sm overflow-hidden"
        >
          <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500" />

          <div className="p-5 sm:p-6 space-y-4 text-xs">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                ทดสอบส่งข้อมูลรายการจองเข้ากลุ่ม LINE
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                เลือกรายการจองจริงจากระบบ
                หรือปรับแก้ข้อความด้านล่างเพื่อทดสอบส่งเข้ากลุ่ม LINE
              </p>
            </div>

            {/* เลือกรายการจองจริงมาจำลอง */}
            {recentBookings.length > 0 && (
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ดึงข้อมูลจากรายการจองจริงในระบบ
                </label>
                <div className="relative">
                  <select
                    value={selectedBookingId}
                    onChange={(e) => handleSelectSampleBooking(e.target.value)}
                    className="appearance-none w-full pl-3.5 pr-9 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  >
                    {recentBookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.roomCode} • {b.title} ({b.bookedBy})
                      </option>
                    ))}
                    <option value="CUSTOM">-- กำหนดข้อความทดสอบเอง --</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-2.5" />
                </div>
              </div>
            )}

            {/* หัวข้อการประชุม */}
            <div>
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
                <span>เรื่อง / หัวข้อการประชุม</span>
              </label>
              <input
                type="text"
                value={testTitle}
                onChange={(e) => setTestTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* ห้องประชุม + สถานะ */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <DoorOpen className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
                  <span>ห้องประชุม</span>
                </label>
                <div className="relative">
                  <select
                    value={testRoomCode}
                    onChange={(e) => {
                      const found = rooms.find(
                        (r) => r.code === e.target.value,
                      );
                      setTestRoomCode(e.target.value);
                      if (found) setTestRoomName(found.name);
                    }}
                    className="appearance-none w-full pl-3.5 pr-9 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.code}>
                        {r.code} • {r.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-2.5" />
                </div>
              </div>

              <div className="sm:col-span-5">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  รูปแบบการ์ดสถานะ
                </label>
                <div className="relative">
                  <select
                    value={testIsTestTag ? "TEST" : testStatus}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === "TEST") {
                        setTestIsTestTag(true);
                      } else {
                        setTestIsTestTag(false);
                        setTestStatus(v as "PENDING" | "APPROVED");
                      }
                    }}
                    className="appearance-none w-full pl-3.5 pr-9 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  >
                    <option value="TEST">
                      ป้าย &ldquo;ทดสอบส่งข้อความ&rdquo;
                    </option>
                    <option value="PENDING">
                      ป้าย &ldquo;รายการจองใหม่ (รออนุมัติ)&rdquo;
                    </option>
                    <option value="APPROVED">
                      ป้าย &ldquo;อนุมัติใช้งานแล้ว&rdquo;
                    </option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-2.5" />
                </div>
              </div>
            </div>

            {/* ผู้ขอใช้ห้อง + จำนวนคน */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8">
                <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <User className="w-3.5 h-3.5 text-sky-600" />
                  <span>ชื่อผู้ขอใช้ห้อง</span>
                </label>
                <input
                  type="text"
                  value={testBookedBy}
                  onChange={(e) => setTestBookedBy(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Users className="w-3.5 h-3.5 text-emerald-600" />
                  <span>ผู้เข้าร่วม (คน)</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={testAttendees}
                  onChange={(e) =>
                    setTestAttendees(Number(e.target.value) || 1)
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* แผนก + เบอร์โทรภายใน */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Building2 className="w-3.5 h-3.5 text-violet-600" />
                  <span>แผนก / กลุ่มงาน</span>
                </label>
                <input
                  type="text"
                  value={testDepartment}
                  onChange={(e) => setTestDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  <span>เบอร์โทรภายใน</span>
                </label>
                <input
                  type="text"
                  value={testInternalPhone}
                  onChange={(e) => setTestInternalPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* ปุ่มส่งทดสอบเข้ากลุ่ม LINE */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSendingTest}
                className="w-full py-3.5 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-[#06C755] via-emerald-600 to-teal-600 hover:brightness-110 shadow-lg shadow-emerald-600/25 ring-1 ring-white/20 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSendingTest
                    ? "กำลังส่ง Flex Message เข้ากลุ่ม LINE..."
                    : "ทดสอบส่งข้อความเข้ากลุ่ม LINE ทันที"}
                </span>
              </button>
            </div>
          </div>
        </form>

        {/* พรีวิว LINE Flex Message ด้านขวา */}
        <div className="lg:col-span-6">
          <LineFlexPreviewCard previewData={previewData} />
        </div>
      </section>

      {/* Modal ตั้งค่า client-key และ secret-key */}
      <LineKeyConfigModal
        key={keyModalOpen ? "line-key-open" : "line-key-closed"}
        isOpen={keyModalOpen}
        config={config}
        isSaving={isSavingConfig}
        onClose={() => setKeyModalOpen(false)}
        onSave={handleSaveCredentials}
      />
    </div>
  );
}

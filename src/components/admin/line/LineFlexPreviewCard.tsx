"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Smartphone,
  Code2,
  Copy,
  Check,
  ExternalLink,
  CalendarDays,
  Clock,
  DoorOpen,
} from "lucide-react";
import {
  buildBookingLineFlexMessage,
  type BookingFlexPayloadInput,
} from "@/lib/line-notify";

interface LineFlexPreviewCardProps {
  previewData: BookingFlexPayloadInput;
}

const emptySubscribe = () => () => {};
function useBrowserOrigin(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => (typeof window !== "undefined" ? window.location.origin : ""),
    () => "",
  );
}

export default function LineFlexPreviewCard({
  previewData,
}: LineFlexPreviewCardProps) {
  const [viewMode, setViewMode] = useState<"VISUAL" | "JSON">("VISUAL");
  const [copied, setCopied] = useState(false);

  const browserOrigin = useBrowserOrigin();
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  const resolvedAppBaseUrl = browserOrigin
    ? `${browserOrigin}${basePath}`
    : undefined;
  const targetManageUrl = `${browserOrigin || "http://localhost:3000"}${basePath}/admin/manageBooking`;

  const flexMessage = buildBookingLineFlexMessage(
    previewData,
    resolvedAppBaseUrl,
  );
  const fullApiPayloadJson = JSON.stringify(
    { messages: [flexMessage] },
    null,
    2,
  );

  const start = new Date(previewData.startTime);
  const end = new Date(previewData.endTime);
  const dateText = start.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeText = `${start.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  })} – ${end.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  })} น.`;

  const isApproved = previewData.status === "APPROVED";
  const headerGradient = previewData.isTest
    ? "from-[#090D16] via-[#1E1B4B] to-[#0284C7]"
    : isApproved
      ? "from-[#064E3B] via-[#0F766E] to-[#059669]"
      : "from-[#090D16] via-[#1E1B4B] to-[#4F46E5]";

  const badgeStyle = previewData.isTest
    ? { label: "ทดสอบส่งข้อความ", cls: "bg-sky-100 text-sky-800" }
    : isApproved
      ? { label: "อนุมัติใช้งานแล้ว", cls: "bg-emerald-100 text-emerald-800" }
      : {
          label: "รายการจองใหม่ (รออนุมัติ)",
          cls: "bg-amber-100 text-amber-800",
        };

  const equipmentSummary =
    previewData.equipments && previewData.equipments.length > 0
      ? previewData.equipments
          .map((e) => `${e.name} (×${e.quantity})`)
          .join(", ")
      : "ไม่ขอเบิกอุปกรณ์เพิ่มเติม";

  const phoneParts: string[] = [];
  if (previewData.internalPhone?.trim()) {
    phoneParts.push(`ภายใน ${previewData.internalPhone.trim()}`);
  }
  if (previewData.mobilePhone?.trim()) {
    phoneParts.push(previewData.mobilePhone.trim());
  }

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(fullApiPayloadJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_16px_45px_-15px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] overflow-hidden">
      <div className="h-1 w-full bg-gradient-to-r from-[#06C755] via-teal-500 to-cyan-500" />

      {/* Header Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            ตัวอย่าง LINE Flex Message
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            พรีวิวรูปแบบการ์ดที่จะแสดงในกลุ่ม LINE จริง
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-200/70 dark:ring-white/10">
          <button
            type="button"
            onClick={() => setViewMode("VISUAL")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              viewMode === "VISUAL"
                ? "bg-gradient-to-r from-[#06C755] to-teal-600 text-white shadow-2xs"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>พรีวิวการ์ด</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("JSON")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              viewMode === "JSON"
                ? "bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-2xs"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>JSON Payload</span>
          </button>
        </div>
      </div>

      {viewMode === "VISUAL" ? (
        /* LINE Chat Room Backdrop Simulator */
        <div className="p-5 sm:p-6 bg-gradient-to-b from-[#8CABD9] via-[#9BB7E0] to-[#84A4D4] dark:from-[#0F172A] dark:via-[#162033] dark:to-[#0B1220] flex justify-center">
          <div className="w-full max-w-[340px] rounded-[22px] bg-white shadow-2xl overflow-hidden ring-1 ring-black/10">
            {/* Flex Bubble Header */}
            <div
              className={`p-4 bg-gradient-to-br ${headerGradient} text-white space-y-2`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold tracking-wider text-cyan-200 uppercase">
                  SMART MEETING • รพ.ยางตลาด
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${badgeStyle.cls}`}
                >
                  {badgeStyle.label}
                </span>
              </div>
              <p className="text-sm font-bold text-white leading-snug">
                {previewData.isTest
                  ? "ทดสอบการเชื่อมต่อ LINE Notify"
                  : "แจ้งเตือนรายการจองห้องประชุม"}
              </p>
            </div>

            {/* Flex Bubble Body */}
            <div className="p-4 bg-white text-slate-900 space-y-3">
              <h4 className="text-[15px] font-bold text-slate-900 leading-snug">
                {previewData.title || "หัวข้อการประชุม"}
              </h4>

              {/* Tinted Info Box */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 inline-flex items-center gap-1">
                    <CalendarDays className="w-3 h-3 text-indigo-500" />
                    วันที่ประชุม
                  </span>
                  <span className="font-bold text-slate-900">{dateText}</span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-indigo-500" />
                    ช่วงเวลา
                  </span>
                  <span className="font-bold text-indigo-600 tabular-nums">
                    {timeText}
                  </span>
                </div>

                <div className="h-px bg-slate-200/80" />

                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-500 inline-flex items-center gap-1 shrink-0">
                    <DoorOpen className="w-3 h-3 text-teal-600" />
                    ห้องประชุม
                  </span>
                  <span className="font-bold text-slate-900 text-right">
                    {previewData.roomCode} • {previewData.roomName}
                  </span>
                </div>
              </div>

              {/* Key-Value Details */}
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-500 shrink-0">ผู้ขอใช้ห้อง</span>
                  <span className="font-bold text-slate-800 text-right">
                    {previewData.bookedBy} ({previewData.attendees} คน)
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-500 shrink-0">
                    แผนก / กลุ่มงาน
                  </span>
                  <span className="font-bold text-slate-800 text-right">
                    {previewData.department || "ไม่ระบุแผนก"}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-500 shrink-0">
                    เบอร์โทรติดต่อ
                  </span>
                  <span className="font-bold text-teal-700 text-right tabular-nums">
                    {phoneParts.length > 0 ? phoneParts.join(" / ") : "-"}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-500 shrink-0">อุปกรณ์โสตฯ</span>
                  <span className="text-slate-700 text-right">
                    {equipmentSummary}
                  </span>
                </div>
              </div>

              {previewData.description?.trim() && (
                <p className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 leading-relaxed">
                  หมายเหตุ: {previewData.description.trim()}
                </p>
              )}

              {/* Flex Bubble Footer Button (คลิกลิงก์ไปหน้าจัดการรายการจองจริง) */}
              <div className="pt-1 space-y-1.5">
                <a
                  href={targetManageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`เปิดหน้าจัดการรายการจอง (${targetManageUrl})`}
                  className={`w-full py-2.5 px-3 rounded-xl text-center text-xs font-bold text-white flex items-center justify-center gap-1.5 hover:brightness-110 transition ${
                    previewData.isTest
                      ? "bg-sky-600"
                      : isApproved
                        ? "bg-emerald-600"
                        : "bg-indigo-600"
                  }`}
                >
                  <span>ตรวจสอบ / จัดการรายการจอง</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <p className="text-[10px] font-mono text-slate-400 text-center truncate">
                  {targetManageUrl}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* JSON Payload View */
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              POST https://morpromt2f.moph.go.th/api/notify/send
            </span>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>คัดลอกแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>คัดลอก JSON</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-4 rounded-2xl bg-slate-950 text-cyan-200 text-[11px] font-mono overflow-x-auto max-h-[430px] leading-relaxed ring-1 ring-white/10">
            {fullApiPayloadJson}
          </pre>
        </div>
      )}
    </div>
  );
}

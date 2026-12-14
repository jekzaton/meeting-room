"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  ShieldCheck,
  ShieldAlert,
  Scale,
  Lock,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { APP_CREDIT, verifyCreditIntegrity } from "@/lib/constant";

interface CreditGuardBadgeProps {
  variant?: "light" | "dark";
  className?: string;
}

const emptySubscribe = () => () => {};

export default function CreditGuardBadge({
  variant = "light",
  className = "",
}: CreditGuardBadgeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [tampered, setTampered] = useState<boolean>(
    () => !verifyCreditIntegrity(),
  );
  const [tamperReason, setTamperReason] = useState<string>(() =>
    !verifyCreditIntegrity()
      ? "ตรวจพบการแก้ไขข้อมูลเครดิตผู้พัฒนาในซอร์สโค้ด"
      : "",
  );

  useEffect(() => {
    const targetEl = textRef.current;
    const wrapperEl = containerRef.current;
    if (!targetEl || !wrapperEl) return;

    const triggerTamper = (reason: string) => {
      setTampered(true);
      setTamperReason((prev) => prev || reason);
    };

    // ฟังก์ชันตรวจสอบความถูกต้องทั้งระดับโค้ดและการแสดงผลบนหน้าเว็บ
    const validateIntegrity = () => {
      if (!verifyCreditIntegrity()) {
        triggerTamper("ตรวจพบการแก้ไขหรือดัดแปลงข้อความเครดิตในไฟล์ระบบ");
        return;
      }

      if (
        !document.body.contains(wrapperEl) ||
        !document.body.contains(targetEl)
      ) {
        triggerTamper("ตรวจพบการลบข้อมูลเครดิตผู้พัฒนาออกจากหน้าเว็บ");
        return;
      }

      const currentText = targetEl.textContent?.trim() || "";
      if (currentText !== APP_CREDIT.TEXT) {
        triggerTamper("ตรวจพบการแก้ไขหรือดัดแปลงข้อความเครดิตบนหน้าเว็บ");
        return;
      }

      const style = window.getComputedStyle(wrapperEl);
      const isHiddenByStyle =
        style.display === "none" ||
        style.visibility === "hidden" ||
        parseFloat(style.opacity) < 0.2 ||
        wrapperEl.getClientRects().length === 0;

      if (isHiddenByStyle) {
        triggerTamper("ตรวจพบการซ่อนหรือปิดบังข้อมูลเครดิตผู้พัฒนา");
      }
    };

    // ตรวจสอบผ่าน Async Timer (ปลอดภัยตามกฎ React 19) + MutationObserver
    const initTimer = setTimeout(validateIntegrity, 100);
    const interval = setInterval(validateIntegrity, 2500);

    const observer = new MutationObserver(() => {
      validateIntegrity();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["style", "class", "hidden"],
    });

    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
      observer.disconnect();
    };
  }, []);

  const isDark = variant === "dark";

  return (
    <>
      {/* Premium Gradient Credit Pill Badge */}
      <div
        ref={containerRef}
        data-credit-protected="true"
        className={`group relative inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full text-[11px] font-medium transition-all duration-300 select-none overflow-hidden ${
          isDark
            ? "bg-gradient-to-r from-indigo-950/90 via-violet-950/90 to-slate-900/90 text-indigo-100 ring-1 ring-inset ring-indigo-400/30 shadow-[0_8px_24px_-6px_rgba(99,102,241,0.4)] backdrop-blur-xl hover:ring-cyan-400/50"
            : "bg-gradient-to-r from-[#0B1120] via-[#1E1B4B] to-[#0F172A] text-white ring-1 ring-inset ring-indigo-400/30 shadow-[0_8px_24px_-8px_rgba(30,27,75,0.5)] hover:shadow-[0_10px_28px_-6px_rgba(79,70,229,0.55)]"
        } ${className}`}
      >
        {/* Subtle Top Inner Highlight */}
        <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />

        {/* Shield Icon with Multi-Stop Gradient */}
        <span className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white flex items-center justify-center shrink-0 shadow-sm ring-1 ring-white/25 group-hover:scale-105 transition-transform">
          <ShieldCheck className="w-3 h-3 stroke-[2.5]" />
        </span>

        {/* Credit Text */}
        <span
          ref={textRef}
          className="tracking-wide bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent font-semibold"
        >
          {APP_CREDIT.TEXT}
        </span>

        <Sparkles className="w-3 h-3 text-cyan-300/80 shrink-0 hidden sm:inline-block" />
      </div>

      {/* Pop-up เตือน พ.ร.บ. คอมพิวเตอร์ (ใช้ Portal แสดงเต็มหน้าจอไม่ถูกตัดขอบ) */}
      {isClient &&
        tampered &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-950/85 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-3xl bg-white ring-2 ring-rose-500/80 shadow-[0_30px_80px_-15px_rgba(225,29,72,0.65)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Top Danger Gradient Bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-rose-500 to-red-600" />

              {/* Header เตือนภัยสีแดงไล่เฉด */}
              <div className="bg-gradient-to-br from-rose-600 via-red-600 to-rose-800 px-6 py-5 text-white flex items-center gap-4 relative overflow-hidden">
                <div className="pointer-events-none absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
                <div className="w-13 h-13 rounded-2xl bg-white/15 ring-1 ring-white/30 flex items-center justify-center shrink-0 shadow-inner">
                  <ShieldAlert className="w-7 h-7 text-white" />
                </div>
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-black/30 px-2.5 py-0.5 rounded-full mb-1 ring-1 ring-white/15">
                    <Lock className="w-3 h-3 text-amber-300" /> Security &
                    Integrity Violation
                  </div>
                  <h2 className="text-lg font-bold leading-snug">
                    แจ้งเตือนการแก้ไขดัดแปลงข้อมูลระบบ!
                  </h2>
                </div>
              </div>

              {/* เนื้อหาข้อกฎหมาย พ.ร.บ. คอมพิวเตอร์ */}
              <div className="p-6 space-y-4 text-slate-700">
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 to-red-50/70 border border-rose-200/80 text-xs sm:text-sm text-rose-900 font-medium">
                  <strong className="text-rose-700">สาเหตุที่ตรวจพบ:</strong>{" "}
                  {tamperReason}
                </div>

                <div className="space-y-2 text-xs sm:text-sm leading-relaxed">
                  <p className="font-bold text-slate-900 flex items-start gap-2">
                    <Scale className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>
                      คำเตือนตามพระราชบัญญัติว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์
                      พ.ศ. 2550 และที่แก้ไขเพิ่มเติม (ฉบับที่ 2) พ.ศ. 2560
                    </span>
                  </p>
                  <p className="text-slate-600 pl-6">
                    การเข้าถึง แก้ไข ดัดแปลง ลบ
                    หรือทำให้เสียหายซึ่งข้อมูลคอมพิวเตอร์หรือเครดิตผู้พัฒนาระบบโดยมิชอบ
                    ถือเป็นความผิดตาม{" "}
                    <strong className="text-slate-900">
                      มาตรา 9 และ มาตรา 10
                    </strong>{" "}
                    แห่ง พ.ร.บ. คอมพิวเตอร์ฯ ต้องระวางโทษจำคุกไม่เกิน 5 ปี
                    หรือปรับไม่เกิน 100,000 บาท หรือทั้งจำทั้งปรับ
                  </p>
                </div>

                {/* กล่องแสดงเครดิตต้นฉบับ */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-center ring-1 ring-indigo-500/30 shadow-inner">
                  <p className="text-[11px] text-indigo-300/80 mb-1">
                    เครดิตลิขสิทธิ์ต้นฉบับที่ถูกต้อง
                  </p>
                  <p className="text-xs sm:text-sm font-bold bg-gradient-to-r from-indigo-200 via-white to-cyan-200 bg-clip-text text-transparent">
<<<<<<< HEAD
                    {APP_CREDIT.TEXT}
=======
                    @2026 By Ton Thanatnin version 1.0 โรงพยาบาลยางตลาด
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="w-full py-3 px-4 rounded-2xl font-semibold text-sm text-white bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:brightness-105 shadow-lg shadow-rose-600/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>คืนค่าข้อมูลต้นฉบับและรีเฟรชหน้าเว็บ</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

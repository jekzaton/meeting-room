import Image from "next/image";
import {
  Sparkles,
  Building2,
  CheckCircle2,
  CalendarCheck2,
  ShieldCheck,
} from "lucide-react";

import lghosLogo from "../../../public/images/logo/lghos.png";

export default function LoginBrandPanel() {
  return (
    <div className="lg:col-span-5 bg-gradient-to-br from-[#090E1A] via-[#17153B] to-[#0C243C] text-white p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
      {/* Ambient Multi-Stop Gradient Orbs */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-gradient-to-b from-indigo-500/30 via-violet-500/15 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute -left-16 bottom-10 w-56 h-56 rounded-full bg-cyan-500/20 blur-3xl" />

      {/* ส่วนบน: โลโก้จัดกึ่งกลาง + ชื่อระบบ */}
      <div className="relative z-10 flex flex-col items-center text-center pt-2">
        {/* Centered Emblem Lockup */}
        <div className="relative flex items-center justify-center mb-5">
          {/* วงแหวนแสงเรืองรองด้านหลังโลโก้ */}
          <div className="pointer-events-none absolute inset-0 scale-125 rounded-full bg-gradient-to-tr from-indigo-500/35 via-violet-500/25 to-cyan-400/35 blur-xl" />

          {/* โลโก้โรงพยาบาลยางตลาด */}
          <div className="relative w-20 h-20 rounded-3xl bg-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.45)] p-2.5 flex items-center justify-center ring-4 ring-white/15">
            <Image
              src={lghosLogo}
              alt="โลโก้โรงพยาบาลยางตลาด"
              width={64}
              height={64}
              priority
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Version Pill */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-cyan-200 ring-1 ring-white/15 backdrop-blur-md mb-3.5">
          <Sparkles className="w-3 h-3 text-cyan-300" />
          <span>Smart Meeting Room v1.0</span>
        </div>

        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
          ระบบบริหารจัดการและ
          <br />
          จองห้องประชุมออนไลน์
        </h2>

        {/* Organization */}
        <p className="text-xs sm:text-sm text-indigo-200/85 mt-2.5 flex items-center justify-center gap-1.5">
          <Building2 className="w-4 h-4 text-cyan-300 shrink-0" />
          <span>โรงพยาบาลยางตลาด จังหวัดกาฬสินธุ์</span>
        </p>
      </div>

      {/* ส่วนกลาง: จุดเด่นระบบ */}
      <div className="hidden lg:block relative z-10 space-y-3 my-7 pt-6 border-t border-white/10 text-xs text-indigo-100/90">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>รองรับการยืนยันตัวตนด้วย Provider ID (Health ID)</span>
        </div>
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>ตรวจสอบตารางเวลาและป้องกันการจองห้องซ้อนอัตโนมัติ</span>
        </div>
        <div className="flex items-center gap-2.5">
          <CalendarCheck2 className="w-4 h-4 text-violet-300 shrink-0" />
          <span>บริหารจัดการห้องประชุม อุปกรณ์ และอนุมัติรายการครบวงจร</span>
        </div>
      </div>

      {/* ส่วนล่าง */}
      <div className="relative z-10 pt-4 border-t border-white/10 hidden lg:flex items-center justify-between text-[11px] text-indigo-300/75">
        <span>Yangtalad Hospital</span>
        <span className="inline-flex items-center gap-1 text-cyan-300/85">
          <ShieldCheck className="w-3.5 h-3.5" /> By Ton Thanatnin
        </span>
      </div>
    </div>
  );
}

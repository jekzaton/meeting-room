"use client";

import Image from "next/image";
import { Building2 } from "lucide-react";
import CreditGuardBadge from "@/components/common/CreditGuardBadge";

import lghosLogo from "../../../public/images/logo/lghos.png";

interface FooterProps {
  variant?: "light" | "admin";
  className?: string;
}

export default function Footer({
  variant = "light",
  className = "",
}: FooterProps) {
  const isAdmin = variant === "admin";

  return (
    <footer
      className={`relative z-10 border-t border-indigo-100/80 dark:border-slate-800/80 bg-gradient-to-r from-white/90 via-indigo-50/35 to-cyan-50/35 dark:from-slate-950/90 dark:via-indigo-950/30 dark:to-slate-900/90 backdrop-blur-2xl transition-colors ${
        isAdmin ? "py-4 px-5 sm:px-8" : "py-5 mt-12"
      } ${className}`}
    >
      <div className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

      <div
        className={`${
          isAdmin ? "w-full" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        } flex flex-col sm:flex-row items-center justify-between gap-3.5 text-xs text-slate-500 dark:text-slate-400`}
      >
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-8 h-8 rounded-xl bg-white shadow-xs ring-1 ring-slate-200/90 dark:ring-white/15 p-1 flex items-center justify-center shrink-0">
            <Image
              src={lghosLogo}
              alt="โลโก้โรงพยาบาลยางตลาด"
              width={26}
              height={26}
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              ระบบบริหารจัดการและจองห้องประชุมออนไลน์
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
              •
            </span>
            <span className="inline-flex items-center justify-center sm:justify-start gap-1 font-semibold bg-gradient-to-r from-indigo-900 to-cyan-700 dark:from-indigo-300 dark:to-cyan-300 bg-clip-text text-transparent">
              <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400 shrink-0" />
              โรงพยาบาลยางตลาด
            </span>
          </div>
        </div>

        <CreditGuardBadge variant="light" />
      </div>
    </footer>
  );
}

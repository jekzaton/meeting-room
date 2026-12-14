"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  KeyRound,
  Save,
  Eye,
  EyeOff,
  Globe,
  ShieldCheck,
  Tag,
} from "lucide-react";
import type { LineNotifyConfigRecord } from "./types";

interface LineKeyConfigModalProps {
  isOpen: boolean;
  config: LineNotifyConfigRecord;
  isSaving: boolean;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    endpointUrl: string;
    clientKey: string;
    secretKey: string;
  }) => Promise<void>;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function LineKeyConfigModal({
  isOpen,
  config,
  isSaving,
  onClose,
  onSave,
}: LineKeyConfigModalProps) {
  const isMounted = useIsMounted();

  const [name, setName] = useState(config.name);
  const [endpointUrl, setEndpointUrl] = useState(config.endpointUrl);
  const [clientKey, setClientKey] = useState(config.clientKey);
  const [secretKey, setSecretKey] = useState(config.secretKey);
  const [showClientKey, setShowClientKey] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, isSaving, onClose]);

  if (!isMounted || !isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!clientKey.trim()) {
      setErrorMsg("กรุณากรอก client-key");
      return;
    }
    if (!secretKey.trim()) {
      setErrorMsg("กรุณากรอก secret-key");
      return;
    }
    if (!endpointUrl.trim().startsWith("http")) {
      setErrorMsg("กรุณาระบุ URL Endpoint ให้ถูกต้อง");
      return;
    }

    await onSave({
      name: name.trim() || "กลุ่มแจ้งเตือนจองห้องประชุม รพ.ยางตลาด",
      endpointUrl: endpointUrl.trim(),
      clientKey: clientKey.trim(),
      secretKey: secretKey.trim(),
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ตั้งค่า client-key และ secret-key"
      className="fixed inset-0 z-[9990] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#090D16] via-[#064E3B] to-[#0F2942] text-white flex items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/25 mb-1">
              <ShieldCheck className="w-3.5 h-3.5" /> MorPromt2F API Credentials
            </span>
            <h2 className="text-base sm:text-lg font-bold">
              ตั้งค่า client-key และ secret-key
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/25 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-200 font-semibold">
              {errorMsg}
            </div>
          )}

          {/* ชื่อการเชื่อมต่อ / กลุ่มเป้าหมาย */}
          <div>
            <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <Tag className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>ชื่อกลุ่ม LINE / คำอธิบาย</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น กลุ่มแจ้งเตือนจองห้องประชุม รพ.ยางตลาด"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Endpoint URL */}
          <div>
            <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <Globe className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>POST Endpoint URL</span>
            </label>
            <input
              type="url"
              value={endpointUrl}
              onChange={(e) => setEndpointUrl(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-mono text-slate-800 dark:text-cyan-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* client-key */}
          <div>
            <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <KeyRound className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
              <span>
                client-key <span className="text-rose-500">*</span>
              </span>
            </label>
            <div className="relative">
              <input
                type={showClientKey ? "text" : "password"}
                value={clientKey}
                onChange={(e) => setClientKey(e.target.value)}
                placeholder="กรอก client-key จากระบบ MorPromt2F..."
                required
                className="w-full pl-3.5 pr-10 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowClientKey((prev) => !prev)}
                aria-label="แสดง/ซ่อน client-key"
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                {showClientKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* secret-key */}
          <div>
            <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <KeyRound className="w-3.5 h-3.5 text-teal-600 dark:text-emerald-400" />
              <span>
                secret-key <span className="text-rose-500">*</span>
              </span>
            </label>
            <div className="relative">
              <input
                type={showSecretKey ? "text" : "password"}
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="กรอก secret-key จากระบบ MorPromt2F..."
                required
                className="w-full pl-3.5 pr-10 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-800/80 text-base sm:text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowSecretKey((prev) => !prev)}
                aria-label="แสดง/ซ่อน secret-key"
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                {showSecretKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-2xl font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              ยกเลิก
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl font-bold text-white bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-emerald-600/25 transition cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>
                {isSaving ? "กำลังบันทึก..." : "บันทึก Key ลงฐานข้อมูล"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

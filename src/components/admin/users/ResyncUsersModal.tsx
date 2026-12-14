"use client";

import { useState } from "react";
import {
  X,
  DatabaseBackup,
  Server,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Terminal,
} from "lucide-react";
import type { ResyncPayload, ResyncSummary } from "./types";

interface ResyncUsersModalProps {
  isOpen: boolean;
  isSyncing: boolean;
  serverError: string;
  lastSummary: ResyncSummary | null;
  onClose: () => void;
  onExecuteResync: (payload: ResyncPayload) => Promise<void>;
}

export default function ResyncUsersModal({
  isOpen,
  isSyncing,
  serverError,
  lastSummary,
  onClose,
  onExecuteResync,
}: ResyncUsersModalProps) {
  const [mode, setMode] = useState<"EXTERNAL_MYSQL" | "HIS_SAMPLE">(
    "EXTERNAL_MYSQL",
  );
  const [host, setHost] = useState("192.168.1.10");
  const [port, setPort] = useState(3306);
  const [database, setDatabase] = useState("hosxp");
  const [user, setUser] = useState("readonly_sync");
  const [password, setPassword] = useState("");
  const [defaultPassword, setDefaultPassword] = useState("user1234");
  const [query, setQuery] = useState(
    "SELECT loginname AS username, name AS full_name, entryposition AS position, '10968' AS hcode, 'โรงพยาบาลยางตลาด' AS hname_th FROM opduser WHERE account_disable IS NULL OR account_disable = 'N' LIMIT 500",
  );

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onExecuteResync({
      mode,
      host,
      port: Number(port) || 3306,
      database,
      user,
      password,
      query,
      defaultPassword,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#064E3B] via-[#0F766E] to-[#0E7490] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center">
              <DatabaseBackup className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                Resync ข้อมูลบุคลากรจาก Database Server
              </h2>
              <p className="text-xs text-teal-100">
                ดึงและอัปเดตรายชื่อบุคลากรจากฐานข้อมูล HIS / HOSxP หรือ HR
                Server เข้าสู่ตาราง users
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[82vh] overflow-y-auto"
        >
          {/* Alert Error */}
          {serverError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-200 font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{serverError}</span>
            </div>
          )}

          {/* Alert Success Summary */}
          {lastSummary && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-900 dark:text-emerald-100 space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                <span>Resync ข้อมูลบุคลากรสำเร็จเรียบร้อย!</span>
              </div>
              <div className="grid grid-cols-4 gap-2 pt-1 text-center">
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60">
                  <div className="text-[10px] text-slate-500">ดึงข้อมูล</div>
                  <div className="font-bold text-sm">
                    {lastSummary.totalFetched}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60">
                  <div className="text-[10px] text-emerald-600">เพิ่มใหม่</div>
                  <div className="font-bold text-sm text-emerald-600">
                    +{lastSummary.created}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60">
                  <div className="text-[10px] text-indigo-600">อัปเดต</div>
                  <div className="font-bold text-sm text-indigo-600">
                    {lastSummary.updated}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60">
                  <div className="text-[10px] text-slate-500">ข้าม</div>
                  <div className="font-bold text-sm">{lastSummary.skipped}</div>
                </div>
              </div>
            </div>
          )}

          {/* เลือกโหมดการซิงค์ */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              เลือกแหล่งข้อมูลต้นทาง (Data Source)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode("EXTERNAL_MYSQL")}
                className={`p-3.5 rounded-2xl text-left text-xs transition flex items-start gap-3 cursor-pointer ${
                  mode === "EXTERNAL_MYSQL"
                    ? "bg-teal-50 dark:bg-teal-500/20 text-teal-950 dark:text-white ring-2 ring-teal-500"
                    : "bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10"
                }`}
              >
                <Server className="w-4 h-4 text-teal-600 dark:text-teal-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">เชื่อมต่อ MySQL Server ภายนอก</div>
                  <div className="text-[11px] opacity-75 mt-0.5">
                    ดึงข้อมูลจริงจาก HOSxP / HIS / HR Server
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode("HIS_SAMPLE")}
                className={`p-3.5 rounded-2xl text-left text-xs transition flex items-start gap-3 cursor-pointer ${
                  mode === "HIS_SAMPLE"
                    ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-950 dark:text-white ring-2 ring-indigo-500"
                    : "bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10"
                }`}
              >
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">จำลองชุดข้อมูลบุคลากร HIS</div>
                  <div className="text-[11px] opacity-75 mt-0.5">
                    ทดสอบซิงค์บุคลากรตัวอย่าง 5 รายเข้าตารางทันที
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* ฟอร์มกรอก Connection กรณีเลือก EXTERNAL_MYSQL */}
          {mode === "EXTERNAL_MYSQL" && (
            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8">
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Database Host / IP Address
                  </label>
                  <input
                    type="text"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    placeholder="192.168.1.10"
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Port
                  </label>
                  <input
                    type="number"
                    value={port}
                    onChange={(e) => setPort(Number(e.target.value))}
                    placeholder="3306"
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ชื่อฐานข้อมูล (Database)
                  </label>
                  <input
                    type="text"
                    value={database}
                    onChange={(e) => setDatabase(e.target.value)}
                    placeholder="hosxp"
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    DB Username
                  </label>
                  <input
                    type="text"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="readonly_sync"
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    DB Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <Terminal className="w-3.5 h-3.5 text-teal-600" />
                  <span>
                    SQL SELECT Query (Alias คอลัมน์: username, full_name,
                    position, email)
                  </span>
                </label>
                <textarea
                  rows={3}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950 font-mono text-xs text-slate-800 dark:text-cyan-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          )}

          {/* รหัสผ่านตั้งต้นสำหรับบัญชีใหม่ที่ซิงค์เข้ามา */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              รหัสผ่านตั้งต้นสำหรับบัญชีที่ถูกเพิ่มใหม่ (Default Password)
            </label>
            <input
              type="text"
              value={defaultPassword}
              onChange={(e) => setDefaultPassword(e.target.value)}
              minLength={6}
              required
              className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSyncing}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              ปิดหน้าต่าง
            </button>

            <button
              type="submit"
              disabled={isSyncing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:brightness-105 shadow-lg shadow-teal-600/25 transition cursor-pointer disabled:opacity-60"
            >
              {isSyncing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลัง Resync ข้อมูล...</span>
                </>
              ) : (
                <>
                  <DatabaseBackup className="w-4 h-4" />
                  <span>เริ่ม Resync ข้อมูลทันที</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

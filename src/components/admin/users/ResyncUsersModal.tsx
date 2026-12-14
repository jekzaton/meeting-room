"use client";

import { useState, useEffect, useId } from "react";
import {
  X,
  DatabaseBackup,
  Server,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Terminal,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";

export type ResyncMode = "PERSON_DB_ENV" | "EXTERNAL_MYSQL" | "HIS_SAMPLE";

export interface ResyncPayload {
  mode: ResyncMode;
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
  query?: string;
  defaultPassword: string;
}

export interface ResyncSummary {
  totalFetched: number;
  created: number;
  updated: number;
  skipped: number;
}

interface ResyncUsersModalProps {
  isOpen: boolean;
  isSyncing: boolean;
  serverError: string;
  lastSummary: ResyncSummary | null;
  onClose: () => void;
  onExecuteResync: (payload: ResyncPayload) => Promise<void>;
}

const DEFAULT_SQL_QUERY =
  "SELECT loginname AS username, name AS full_name, entryposition AS position, '10968' AS hcode, 'โรงพยาบาลยางตลาด' AS hname_th FROM opduser WHERE account_disable IS NULL OR account_disable = 'N' LIMIT 500";

export default function ResyncUsersModal({
  isOpen,
  isSyncing,
  serverError,
  lastSummary,
  onClose,
  onExecuteResync,
}: ResyncUsersModalProps) {
  const titleId = useId();
  const hostInputId = useId();
  const portInputId = useId();
  const dbInputId = useId();
  const userInputId = useId();
  const passInputId = useId();
  const queryInputId = useId();
  const defaultPassInputId = useId();

  const [mode, setMode] = useState<ResyncMode>("PERSON_DB_ENV");
  const [host, setHost] = useState("172.16.101.34");
  const [port, setPort] = useState(3306);
  const [database, setDatabase] = useState("person_yth_db");
  const [user, setUser] = useState("yth");
  const [password, setPassword] = useState("");
  const [showDbPassword, setShowDbPassword] = useState(false);
  const [defaultPassword, setDefaultPassword] = useState("user1234");
  const [query, setQuery] = useState(DEFAULT_SQL_QUERY);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSyncing) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSyncing, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSyncing) return;

    const trimmedDefaultPassword = defaultPassword.trim() || "user1234";

    if (mode === "EXTERNAL_MYSQL") {
      await onExecuteResync({
        mode,
        host: host.trim(),
        port: Number(port) || 3306,
        database: database.trim(),
        user: user.trim(),
        password,
        query: query.trim(),
        defaultPassword: trimmedDefaultPassword,
      });
      return;
    }

    await onExecuteResync({
      mode,
      defaultPassword: trimmedDefaultPassword,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={() => {
        if (!isSyncing) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#064E3B] via-[#0F766E] to-[#0E7490] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center shrink-0">
              <DatabaseBackup className="w-5 h-5 text-emerald-200" />
            </div>
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg font-bold truncate">
                Resync ข้อมูลบุคลากรจาก Database Server
              </h2>
              <p className="text-xs text-teal-100 mt-0.5">
                ดึงและอัปเดตรายชื่อบุคลากรจากฐานข้อมูลบุคลากร (person_yth_db)
                หรือ HIS / HOSxP เข้าสู่ตาราง users
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSyncing}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer shrink-0 disabled:opacity-50"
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
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-200 font-medium flex items-start gap-2.5"
            >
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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center tabular-nums">
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    ดึงข้อมูล
                  </div>
                  <div className="font-bold text-sm">
                    {lastSummary.totalFetched}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60">
                  <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                    เพิ่มใหม่
                  </div>
                  <div className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                    +{lastSummary.created}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60">
                  <div className="text-[10px] text-indigo-600 dark:text-cyan-400">
                    อัปเดต
                  </div>
                  <div className="font-bold text-sm text-indigo-600 dark:text-cyan-400">
                    {lastSummary.updated}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    ข้าม
                  </div>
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => setMode("PERSON_DB_ENV")}
                className={`p-3.5 rounded-2xl text-left text-xs transition flex items-start gap-2.5 cursor-pointer disabled:opacity-60 ${
                  mode === "PERSON_DB_ENV"
                    ? "bg-emerald-50 dark:bg-emerald-500/20 text-emerald-950 dark:text-white ring-2 ring-emerald-500"
                    : "bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10"
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">ฐานบุคลากร (.env)</div>
                  <div className="text-[11px] opacity-75 mt-0.5">
                    ซิงค์อัตโนมัติจาก person_yth_db
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={isSyncing}
                onClick={() => setMode("EXTERNAL_MYSQL")}
                className={`p-3.5 rounded-2xl text-left text-xs transition flex items-start gap-2.5 cursor-pointer disabled:opacity-60 ${
                  mode === "EXTERNAL_MYSQL"
                    ? "bg-teal-50 dark:bg-teal-500/20 text-teal-950 dark:text-white ring-2 ring-teal-500"
                    : "bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10"
                }`}
              >
                <Server className="w-4 h-4 text-teal-600 dark:text-teal-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">กำหนด MySQL เอง</div>
                  <div className="text-[11px] opacity-75 mt-0.5">
                    เชื่อมต่อ HOSxP / HIS ระบุ Host เอง
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={isSyncing}
                onClick={() => setMode("HIS_SAMPLE")}
                className={`p-3.5 rounded-2xl text-left text-xs transition flex items-start gap-2.5 cursor-pointer disabled:opacity-60 ${
                  mode === "HIS_SAMPLE"
                    ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-950 dark:text-white ring-2 ring-indigo-500"
                    : "bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10"
                }`}
              >
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">จำลองข้อมูล HIS</div>
                  <div className="text-[11px] opacity-75 mt-0.5">
                    ทดสอบซิงค์บุคลากรตัวอย่าง 5 ราย
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* คำอธิบายเมื่อเลือกโหมด PERSON_DB_ENV */}
          {mode === "PERSON_DB_ENV" && (
            <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-500/25 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
              ระบบจะใช้ค่าการเชื่อมต่อ{" "}
              <code className="font-mono font-semibold px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/70">
                PERSON_DB_HOST / PERSON_DB_NAME
              </code>{" "}
              ที่ตั้งค่าไว้ใน Server
              อัตโนมัติโดยไม่ต้องกรอกรหัสผ่านฐานข้อมูลใหม่
            </div>
          )}

          {/* ฟอร์มกรอก Connection กรณีเลือก EXTERNAL_MYSQL */}
          {mode === "EXTERNAL_MYSQL" && (
            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8">
                  <label
                    htmlFor={hostInputId}
                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Database Host / IP Address
                  </label>
                  <input
                    id={hostInputId}
                    type="text"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    placeholder="172.16.101.34"
                    disabled={isSyncing}
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-60"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label
                    htmlFor={portInputId}
                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Port
                  </label>
                  <input
                    id={portInputId}
                    type="number"
                    value={port}
                    onChange={(e) => setPort(Number(e.target.value))}
                    placeholder="3306"
                    disabled={isSyncing}
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white tabular-nums disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor={dbInputId}
                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    ชื่อฐานข้อมูล (Database)
                  </label>
                  <input
                    id={dbInputId}
                    type="text"
                    value={database}
                    onChange={(e) => setDatabase(e.target.value)}
                    placeholder="person_yth_db"
                    disabled={isSyncing}
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor={userInputId}
                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    DB Username
                  </label>
                  <input
                    id={userInputId}
                    type="text"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="yth"
                    disabled={isSyncing}
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor={passInputId}
                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    DB Password
                  </label>
                  <div className="relative">
                    <input
                      id={passInputId}
                      type={showDbPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={isSyncing}
                      className="w-full pl-3.5 pr-9 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowDbPassword((prev) => !prev)}
                      disabled={isSyncing}
                      aria-label={
                        showDbPassword
                          ? "ซ่อนรหัสผ่านฐานข้อมูล"
                          : "แสดงรหัสผ่านฐานข้อมูล"
                      }
                      className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-teal-600 dark:hover:text-cyan-300 cursor-pointer"
                    >
                      {showDbPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor={queryInputId}
                  className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  <Terminal className="w-3.5 h-3.5 text-teal-600" />
                  <span>
                    SQL SELECT Query (Alias คอลัมน์: username, full_name,
                    position, email)
                  </span>
                </label>
                <textarea
                  id={queryInputId}
                  rows={3}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={isSyncing}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950 font-mono text-xs text-slate-800 dark:text-cyan-200 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-60"
                />
              </div>
            </div>
          )}

          {/* รหัสผ่านตั้งต้นสำหรับบัญชีใหม่ที่ซิงค์เข้ามา */}
          <div>
            <label
              htmlFor={defaultPassInputId}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              รหัสผ่านตั้งต้นสำหรับบัญชีที่ถูกเพิ่มใหม่ (Default Password)
            </label>
            <input
              id={defaultPassInputId}
              type="text"
              value={defaultPassword}
              onChange={(e) => setDefaultPassword(e.target.value)}
              minLength={6}
              disabled={isSyncing}
              required
              className="w-full px-4 py-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-60"
            />
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSyncing}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer disabled:opacity-50"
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

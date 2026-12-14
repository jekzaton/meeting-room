"use client";

import { useState } from "react";
import {
  X,
  DatabaseBackup,
  Server,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Table2,
} from "lucide-react";
import { apiClient } from "@/lib/axios";

export interface PersonDbSummary {
  resource: string;
  totalFetched: number;
  created: number;
  updated: number;
  skipped: number;
}

interface PersonDbResyncModalProps {
  isOpen: boolean;
  sourceTableName: string;
  targetTitle: string;
  endpointPath: string;
  showDefaultPassword?: boolean;
  onClose: () => void;
  onSuccess: (summary: PersonDbSummary) => Promise<void> | void;
}

export default function PersonDbResyncModal({
  isOpen,
  sourceTableName,
  targetTitle,
  endpointPath,
  showDefaultPassword = false,
  onClose,
  onSuccess,
}: PersonDbResyncModalProps) {
  const [host, setHost] = useState("172.16.101.34");
  const [port, setPort] = useState(3306);
  const [database, setDatabase] = useState("person_yth_db");
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [defaultPassword, setDefaultPassword] = useState("user1234");

  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<PersonDbSummary | null>(null);

  if (!isOpen) return null;

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    setError("");
    setSummary(null);

    try {
      // ตัด prefix '/meeting-room/api' ออกหากส่งมาแบบเต็ม เพื่อให้ต่อกับ apiClient.baseURL ได้ตรง
      const normalizedPath = endpointPath.replace(
        /^\/meeting-room\/api|^\/api/,
        "",
      );

      const { data } = await apiClient.post<{
        success: boolean;
        summary: PersonDbSummary;
      }>(
        normalizedPath,
        {
          host,
          port: Number(port) || 3306,
          database,
          user,
          password,
          defaultPassword,
        },
        { timeout: 45000 },
      );

      setSummary(data.summary);
      await onSuccess(data.summary);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ปลายทาง 172.16.101.34 ได้",
      );
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#064E3B] via-[#0F766E] to-[#0E7490] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center">
              <DatabaseBackup className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Resync {targetTitle}
              </h2>
              <p className="text-xs text-teal-100 flex items-center gap-1.5 mt-0.5">
                <Server className="w-3.5 h-3.5" />
                <span>172.16.101.34 • person_yth_db.{sourceTableName}</span>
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

        <form onSubmit={handleSync} className="p-6 space-y-4">
          {/* Source Table Badge */}
          <div className="p-3.5 rounded-2xl bg-teal-50/80 dark:bg-teal-950/35 ring-1 ring-teal-500/25 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-900 dark:text-teal-200">
              <Table2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              ตารางต้นทางที่ซิงค์:
            </span>
            <code className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 font-mono font-bold text-teal-700 dark:text-cyan-300 ring-1 ring-teal-500/20">
              person_yth_db.{sourceTableName}
            </code>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-200 font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {summary && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                <span>Resync ข้อมูลจาก 172.16.101.34 สำเร็จเรียบร้อย!</span>
              </div>
              <div className="grid grid-cols-4 gap-2 pt-1 text-center">
                <div className="p-2 rounded-xl bg-white/85 dark:bg-slate-900/70">
                  <div className="text-[10px] text-slate-500">ทั้งหมด</div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">
                    {summary.totalFetched}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/85 dark:bg-slate-900/70">
                  <div className="text-[10px] text-emerald-600">เพิ่มใหม่</div>
                  <div className="font-bold text-sm text-emerald-600">
                    +{summary.created}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/85 dark:bg-slate-900/70">
                  <div className="text-[10px] text-indigo-600">อัปเดต</div>
                  <div className="font-bold text-sm text-indigo-600">
                    {summary.updated}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white/85 dark:bg-slate-900/70">
                  <div className="text-[10px] text-slate-500">ข้าม</div>
                  <div className="font-bold text-sm text-slate-700 dark:text-slate-300">
                    {summary.skipped}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Connection Parameters */}
          <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              หากตั้งค่า <code className="font-semibold">PERSON_DB_USER</code>{" "}
              และ <code className="font-semibold">PERSON_DB_PASSWORD</code> ใน{" "}
              <code className="font-semibold">.env</code> ไว้แล้ว
              สามารถเว้นช่องรหัสผ่านว่างแล้วกดปุ่มเริ่ม Resync ได้ทันที
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8">
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Server IP / Host
                </label>
                <input
                  type="text"
                  value={host}
                  onChange={(e) => setHost(e.target.value)}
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
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Database Name
                </label>
                <input
                  type="text"
                  value={database}
                  onChange={(e) => setDatabase(e.target.value)}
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
                  placeholder="(อ่านจาก .env)"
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
                  placeholder="(อ่านจาก .env)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {showDefaultPassword && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  รหัสผ่านตั้งต้น (กรณีบัญชีต้นทางไม่ได้เข้ารหัส Bcrypt)
                </label>
                <input
                  type="text"
                  value={defaultPassword}
                  onChange={(e) => setDefaultPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSyncing}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition cursor-pointer"
            >
              ปิดหน้าต่าง
            </button>

            <button
              type="submit"
              disabled={isSyncing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:brightness-105 shadow-lg shadow-teal-600/25 transition cursor-pointer disabled:opacity-60"
            >
              {isSyncing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลัง Resync...</span>
                </>
              ) : (
                <>
                  <DatabaseBackup className="w-4 h-4" />
                  <span>เริ่ม Resync ทันที</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

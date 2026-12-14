"use client";

import { useState, useMemo, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  UserPlus,
  Pencil,
  ShieldCheck,
  User,
  CreditCard,
  Lock,
  Phone,
  Building2,
  Briefcase,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Ban,
  Save,
} from "lucide-react";
import SearchableSelect from "@/components/common/SearchableSelect";
import type {
  UnifiedAccountRow,
  UserFormPayload,
  AccountTableType,
  DepartmentOption,
  PositionOption,
} from "./types";

interface UserFormModalProps {
  isOpen: boolean;
  editingAccount: UnifiedAccountRow | null;
  existingAccounts: UnifiedAccountRow[];
  departments: DepartmentOption[];
  positions: PositionOption[];
  isSubmitting: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (payload: UserFormPayload, editId?: string) => Promise<void>;
}

const PREFIX_SUGGESTIONS = [
  "นาย",
  "นาง",
  "นางสาว",
  "นพ.",
  "พญ.",
  "ทพ.",
  "ทพญ.",
  "ภก.",
  "ภญ.",
  "พว.",
  "กภ.",
  "ทนพ.",
  "ทนพญ.",
];

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

interface AccountStatusToggleCardProps {
  isActive: boolean;
  onToggle: () => void;
}

function AccountStatusToggleCard({
  isActive,
  onToggle,
}: AccountStatusToggleCardProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
        สถานะการใช้งาน
      </label>

      <div
        role="switch"
        aria-checked={isActive}
        aria-label="สถานะการใช้งานบัญชี"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle();
          }
        }}
        className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer select-none flex items-center justify-between gap-3.5 ${
          isActive
            ? "bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-white dark:from-emerald-950/45 dark:via-teal-950/25 dark:to-slate-900/90 border-emerald-300/90 dark:border-emerald-500/35 ring-1 ring-emerald-500/15"
            : "bg-gradient-to-r from-rose-50/90 via-amber-50/50 to-white dark:from-rose-950/45 dark:via-slate-900 dark:to-slate-900/90 border-rose-300/90 dark:border-rose-500/35 ring-1 ring-rose-500/15"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0 transition-all duration-200 ${
              isActive
                ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25"
                : "bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/25"
            }`}
          >
            {isActive ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Ban className="w-4 h-4" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-xs sm:text-sm font-bold transition-colors ${
                  isActive
                    ? "text-emerald-900 dark:text-emerald-200"
                    : "text-rose-900 dark:text-rose-200"
                }`}
              >
                {isActive
                  ? "เปิดใช้งานปกติ (Active)"
                  : "ระงับการใช้งาน (Suspended)"}
              </span>

              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                }`}
              >
                {isActive ? "เข้าสู่ระบบได้" : "ปิดสิทธิ์ชั่วคราว"}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {isActive
                ? "อนุญาตให้บัญชีนี้เข้าสู่ระบบและใช้งานสิทธิ์ตามปกติ"
                : "ระงับการเข้าสู่ระบบของบัญชีนี้ชั่วคราวโดยไม่ลบประวัติ"}
            </p>
          </div>
        </div>

        {/* Animated Pill Toggle */}
        <div
          aria-hidden="true"
          className={`relative w-12 h-6.5 rounded-full p-1 transition-colors duration-200 shrink-0 ${
            isActive
              ? "bg-gradient-to-r from-emerald-500 to-teal-600 shadow-inner"
              : "bg-rose-400/90 dark:bg-rose-600/80 shadow-inner"
          }`}
        >
          <span
            className={`block w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-out ${
              isActive ? "translate-x-5.5" : "translate-x-0"
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export default function UserFormModal({
  isOpen,
  editingAccount,
  existingAccounts,
  departments,
  positions,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  const isMounted = useIsMounted();

  const [targetTable, setTargetTable] = useState<AccountTableType>(
    () => editingAccount?.accountTable || "USER",
  );

  // Fields for USER (ac_cid, username = ac_cid, ac_pname, ac_fname, ac_lname, ac_phone_number, dep_id, ps_id)
  const [acCid, setAcCid] = useState(() => editingAccount?.ac_cid || "");
  const [acPname, setAcPname] = useState(() => editingAccount?.ac_pname || "");
  const [acFname, setAcFname] = useState(() => editingAccount?.ac_fname || "");
  const [acLname, setAcLname] = useState(() => editingAccount?.ac_lname || "");
  const [acPhoneNumber, setAcPhoneNumber] = useState(
    () => editingAccount?.ac_phone_number || "",
  );
  const [depId, setDepId] = useState<string>(() =>
    editingAccount?.dep_id ? String(editingAccount.dep_id) : "",
  );
  const [psId, setPsId] = useState<string>(() =>
    editingAccount?.ps_id ? String(editingAccount.ps_id) : "",
  );

  // Fields for ADMIN
  const [adminUsername, setAdminUsername] = useState(
    () => editingAccount?.username || "",
  );
  const [adminFullName, setAdminFullName] = useState(
    () => editingAccount?.fullName || "",
  );

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email] = useState(() => editingAccount?.email || "");
  const [isActive, setIsActive] = useState<boolean>(
    () => editingAccount?.isActive ?? true,
  );

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, isSubmitting, onClose]);

  // ตรวจสอบเลขบัตรประชาชน (ac_cid) ห้ามซ้ำแบบ Real-time
  const duplicateCidError = useMemo(() => {
    if (targetTable !== "USER") return "";
    const cleanCid = acCid.trim();
    if (!cleanCid) return "";

    if (!/^\d{13}$/.test(cleanCid)) {
      return "เลขบัตรประชาชน (ac_cid) ต้องเป็นตัวเลข 13 หลัก";
    }

    const dup = existingAccounts.find(
      (acc) =>
        acc.accountTable === "USER" &&
        acc.id !== editingAccount?.id &&
        (acc.ac_cid === cleanCid || acc.username === cleanCid),
    );

    if (dup) {
      return `เลขบัตรประชาชน (ac_cid) "${cleanCid}" ซ้ำกับผู้ใช้งาน "${dup.fullName}" ไม่สามารถใช้เลขซ้ำได้`;
    }

    return "";
  }, [targetTable, acCid, existingAccounts, editingAccount]);

  const departmentOptions = useMemo(
    () =>
      departments.map((d) => ({
        value: String(d.dep_id),
        label: d.dep_name,
        badge: `#${d.dep_id}`,
        sublabel: d.dep_phone ? `โทรภายใน: ${d.dep_phone}` : undefined,
      })),
    [departments],
  );

  const positionOptions = useMemo(
    () =>
      positions.map((p) => ({
        value: String(p.ps_id),
        label: p.ps_name,
        badge: `#${p.ps_id}`,
      })),
    [positions],
  );

  if (!isMounted || !isOpen) return null;

  const activeError = duplicateCidError || serverError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (duplicateCidError) return;

    const cleanCid = acCid.trim();
    const fullName =
      targetTable === "USER"
        ? `${acPname.trim()}${acFname.trim()} ${acLname.trim()}`.trim()
        : adminFullName.trim();

    await onSubmit(
      {
        targetTable,
        ac_cid: cleanCid,
        username: targetTable === "USER" ? cleanCid : adminUsername.trim(),
        password,
        ac_pname: acPname.trim(),
        ac_fname: acFname.trim(),
        ac_lname: acLname.trim(),
        fullName,
        ac_phone_number: acPhoneNumber.trim(),
        email: email.trim(),
        dep_id: depId ? Number(depId) : null,
        ps_id: psId ? Number(psId) : null,
        isActive,
      },
      editingAccount?.id,
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        editingAccount
          ? "แก้ไขข้อมูลบัญชีผู้ใช้งาน"
          : "เพิ่มบัญชีผู้ใช้งาน / Admin ใหม่"
      }
      className="fixed inset-0 z-[9990] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-900/10 dark:ring-white/15 shadow-[0_28px_70px_-15px_rgba(15,23,42,0.45)] dark:shadow-[0_32px_80px_-15px_rgba(0,0,0,0.85)] overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gradient Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500" />

        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#090D16] via-[#1E1B4B] to-[#0F2942] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/12 ring-1 ring-white/20 flex items-center justify-center shrink-0">
              {editingAccount ? (
                <Pencil className="w-4 h-4 text-cyan-300" />
              ) : (
                <UserPlus className="w-5 h-5 text-cyan-300" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold tracking-tight truncate">
                {editingAccount
                  ? "แก้ไขข้อมูลบัญชีผู้ใช้งาน"
                  : "เพิ่มบัญชีผู้ใช้งาน / Admin ใหม่"}
              </h2>
              <p className="text-[11px] sm:text-xs text-indigo-200/85 truncate">
                ใช้เลขบัตรประชาชน 13 หลัก (ac_cid) เป็น Username •
                ห้ามตั้งเลขบัตรซ้ำกัน
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/25 text-white transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[82vh] overflow-y-auto"
        >
          {activeError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-200 font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{activeError}</span>
            </div>
          )}

          {/* เลือกประเภทบัญชี (ตอนเพิ่มใหม่เท่านั้น) */}
          {!editingAccount && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                ประเภทบัญชีและระดับสิทธิ์
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTargetTable("USER")}
                  className={`p-3 rounded-2xl text-left text-xs transition flex items-center gap-2.5 cursor-pointer ${
                    targetTable === "USER"
                      ? "bg-sky-50 dark:bg-sky-500/20 text-sky-900 dark:text-white ring-2 ring-sky-500"
                      : "bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10"
                  }`}
                >
                  <User className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <div>
                    <div className="font-bold">บุคลากรทั่วไป (USER)</div>
                    <div className="text-[10px] opacity-75">
                      ใช้เลขบัตร 13 หลัก (ac_cid) เป็น Username
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTargetTable("ADMIN")}
                  className={`p-3 rounded-2xl text-left text-xs transition flex items-center gap-2.5 cursor-pointer ${
                    targetTable === "ADMIN"
                      ? "bg-violet-50 dark:bg-violet-500/20 text-violet-900 dark:text-white ring-2 ring-violet-500"
                      : "bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-white/10"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                  <div>
                    <div className="font-bold">ผู้ดูแลระบบ (ADMIN)</div>
                    <div className="text-[10px] opacity-75">
                      จัดการตั้งค่าทั้งหมดในระบบหลังบ้าน
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {targetTable === "USER" ? (
            <>
              {/* แถวที่ 1: ac_cid (13 หลัก) + Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    เลขบัตรประชาชน / Username{" "}
                    <span className="font-mono text-[11px] text-slate-400">
                      (ac_cid)
                    </span>{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-indigo-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={13}
                      value={acCid}
                      onChange={(e) =>
                        setAcCid(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="เลขบัตรประชาชน 13 หลัก"
                      required
                      className={`w-full pl-10 pr-4 py-2.5 rounded-2xl border bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${
                        duplicateCidError
                          ? "border-rose-400 focus:ring-rose-500"
                          : "border-slate-200 dark:border-white/10 focus:ring-indigo-500"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {editingAccount
                      ? "รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)"
                      : "รหัสผ่าน (ac_password) *"}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        editingAccount
                          ? "•••••••• (ไม่เปลี่ยน)"
                          : "อย่างน้อย 6 ตัวอักษร"
                      }
                      required={!editingAccount}
                      className="w-full pl-10 pr-10 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"
                      }
                      className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* แถวที่ 2: คำนำหน้า (ac_pname) + ชื่อ (ac_fname) + นามสกุล (ac_lname) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    คำนำหน้า{" "}
                    <span className="font-mono text-[10px] text-slate-400">
                      (ac_pname)
                    </span>
                  </label>
                  <input
                    type="text"
                    list="pname-presets"
                    value={acPname}
                    onChange={(e) => setAcPname(e.target.value)}
                    placeholder="เช่น นาย / พว."
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <datalist id="pname-presets">
                    {PREFIX_SUGGESTIONS.map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    ชื่อจริง{" "}
                    <span className="font-mono text-[10px] text-slate-400">
                      (ac_fname)
                    </span>{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={acFname}
                    onChange={(e) => setAcFname(e.target.value)}
                    placeholder="ชื่อจริง"
                    required
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    นามสกุล{" "}
                    <span className="font-mono text-[10px] text-slate-400">
                      (ac_lname)
                    </span>{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={acLname}
                    onChange={(e) => setAcLname(e.target.value)}
                    placeholder="นามสกุล"
                    required
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* แถวที่ 3: Searchable Dropdown แผนก (dep_id) + ตำแหน่ง (ps_id) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SearchableSelect
                  label="แผนก / กลุ่มงาน (dep_id)"
                  placeholder="-- เลือกแผนก / กลุ่มงาน --"
                  searchPlaceholder="พิมพ์ชื่อแผนกหรือเบอร์โทร..."
                  icon={<Building2 className="w-4 h-4" />}
                  value={depId}
                  onChange={setDepId}
                  options={departmentOptions}
                />

                <SearchableSelect
                  label="ตำแหน่งบุคลากร (ps_id)"
                  placeholder="-- เลือกตำแหน่ง --"
                  searchPlaceholder="พิมพ์ชื่อตำแหน่ง..."
                  icon={<Briefcase className="w-4 h-4" />}
                  value={psId}
                  onChange={setPsId}
                  options={positionOptions}
                />
              </div>

              {/* แถวที่ 4: เบอร์โทรศัพท์ (ac_phone_number) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  เบอร์โทรศัพท์{" "}
                  <span className="font-mono text-[10px] text-slate-400">
                    (ac_phone_number)
                  </span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-teal-600 dark:text-cyan-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    maxLength={20}
                    value={acPhoneNumber}
                    onChange={(e) => setAcPhoneNumber(e.target.value)}
                    placeholder="เช่น 08x-xxx-xxxx"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* แถวที่ 5: สถานะการใช้งาน (Premium Interactive Toggle Card) */}
              <AccountStatusToggleCard
                isActive={isActive}
                onToggle={() => setIsActive((prev) => !prev)}
              />
            </>
          ) : (
            /* ฟอร์มสำหรับ ADMIN */
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ชื่อ-นามสกุลผู้ดูแลระบบ{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={adminFullName}
                  onChange={(e) => setAdminFullName(e.target.value)}
                  placeholder="เช่น Ton Thanatnin"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    placeholder="เช่น it.admin"
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {editingAccount
                      ? "รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)"
                      : "รหัสผ่าน *"}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="อย่างน้อย 6 ตัวอักษร"
                      required={!editingAccount}
                      className="w-full pl-4 pr-10 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"
                      }
                      className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* สถานะการใช้งานสำหรับ ADMIN (Premium Interactive Toggle Card) */}
              <AccountStatusToggleCard
                isActive={isActive}
                onToggle={() => setIsActive((prev) => !prev)}
              />
            </>
          )}

          {/* Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting || Boolean(duplicateCidError)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-indigo-600/25 transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            >
              {editingAccount ? (
                <Save className="w-4 h-4" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? "กำลังบันทึก..."
                  : editingAccount
                    ? "บันทึกการแก้ไข"
                    : "สร้างบัญชี"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

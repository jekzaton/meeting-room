"use client";

import {
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  Sun,
  Sunset,
  CalendarRange,
  AlertCircle,
  Search,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import {
  type TimeSlotInput,
  THIRTY_MIN_TIME_OPTIONS,
  addMinutesToTimeStr,
} from "./types";

interface DateTimeSlotSelectorProps {
  startDate: string;
  endDate: string;
  timeSlots: TimeSlotInput[];
  minDate: string;
  validationError: string;
  hasSearched: boolean;
  isDirtySinceSearch: boolean;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
  onAddSlot: () => void;
  onUpdateSlot: (
    id: string,
    field: "startTime" | "endTime",
    value: string,
  ) => void;
  onRemoveSlot: (id: string) => void;
  onApplyPreset: (
    preset: "MORNING" | "AFTERNOON" | "SPLIT_BOTH" | "FULL_DAY",
  ) => void;
  onSearchRooms: () => void;
}

export default function DateTimeSlotSelector({
  startDate,
  endDate,
  timeSlots,
  minDate,
  validationError,
  hasSearched,
  isDirtySinceSearch,
  onStartDateChange,
  onEndDateChange,
  onAddSlot,
  onUpdateSlot,
  onRemoveSlot,
  onApplyPreset,
  onSearchRooms,
}: DateTimeSlotSelectorProps) {
  const dayCount = (() => {
    if (!startDate || !endDate) return 0;
    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [ey, em, ed] = endDate.split("-").map(Number);
    const s = new Date(sy, sm - 1, sd).getTime();
    const e = new Date(ey, em - 1, ed).getTime();
    if (e < s) return 0;
    return Math.round((e - s) / 86400000) + 1;
  })();

  return (
    <section className="rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] dark:shadow-[0_18px_45px_-15px_rgba(0,0,0,0.55)] overflow-hidden">
      <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500" />

      <div className="p-5 sm:p-6 space-y-5">
        {/* Step Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white font-bold text-sm flex items-center justify-center shadow-sm shrink-0">
              1
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                เลือกช่วงวันที่และช่วงเวลาใช้งาน
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                เลือกวันและเวลา (ขยับทีละ 30 นาที) แล้วกด{" "}
                <strong className="text-indigo-600 dark:text-cyan-300">
                  ค้นหาห้องประชุมที่ว่าง
                </strong>
              </p>
            </div>
          </div>

          {dayCount > 0 && (
            <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-cyan-300 ring-1 ring-indigo-500/25 tabular-nums">
              <CalendarRange className="w-3.5 h-3.5" />
              <span>
                {dayCount === 1 ? "จอง 1 วัน" : `จองต่อเนื่อง ${dayCount} วัน`}{" "}
                • {timeSlots.length} ช่วงเวลา/วัน
              </span>
            </span>
          )}
        </div>

        {/* ช่วงวันที่ (วันที่เริ่มต้น - วันที่สิ้นสุด) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 ring-1 ring-slate-200/80 dark:ring-white/10">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
              <span>
                วันที่เริ่มต้น <span className="text-rose-500">*</span>
              </span>
            </label>
            <input
              type="date"
              min={minDate}
              value={startDate}
              onChange={(e) => {
                const nextStart = e.target.value;
                onStartDateChange(nextStart);
                if (!endDate || nextStart > endDate) {
                  onEndDateChange(nextStart);
                }
              }}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-base sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
              <span>
                วันที่สิ้นสุด <span className="text-rose-500">*</span>
              </span>
            </label>
            <input
              type="date"
              min={startDate || minDate}
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-base sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            />
          </div>
        </div>

        {/* ปุ่มลัดเลือกช่วงเวลา */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            ปุ่มลัดเลือกช่วงเวลา:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onApplyPreset("MORNING")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 ring-1 ring-amber-300/70 dark:ring-amber-500/30 hover:brightness-95 transition cursor-pointer"
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span>ช่วงเช้า (08:30–12:00)</span>
            </button>

            <button
              type="button"
              onClick={() => onApplyPreset("AFTERNOON")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-200 ring-1 ring-sky-300/70 dark:ring-sky-500/30 hover:brightness-95 transition cursor-pointer"
            >
              <Sunset className="w-3.5 h-3.5 text-sky-500" />
              <span>ช่วงบ่าย (13:00–16:30)</span>
            </button>

            <button
              type="button"
              onClick={() => onApplyPreset("SPLIT_BOTH")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-cyan-200 ring-1 ring-indigo-300/80 dark:ring-indigo-500/35 hover:brightness-95 transition cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-300" />
              <span>เช้า + บ่าย (แยก 2 ช่วงใน 1 วัน)</span>
            </button>

            <button
              type="button"
              onClick={() => onApplyPreset("FULL_DAY")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-300/70 dark:ring-emerald-500/30 hover:brightness-95 transition cursor-pointer"
            >
              <span>เต็มวัน (08:30–16:30)</span>
            </button>
          </div>
        </div>

        {/* รายการช่วงเวลา (Picker ขยับทีละ 30 นาที) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              กำหนดช่วงเวลาใช้งาน ({timeSlots.length} ช่วง)
            </label>

            <button
              type="button"
              onClick={onAddSlot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 ring-1 ring-indigo-200/80 dark:ring-indigo-500/30 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่มช่วงเวลาในวันเดียวกัน</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {timeSlots.map((slot, idx) => {
              const [sh, sm] = slot.startTime.split(":").map(Number);
              const startTotalMins = sh * 60 + sm;

              const endOptions = THIRTY_MIN_TIME_OPTIONS.filter((t) => {
                const [eh, em] = t.split(":").map(Number);
                return eh * 60 + em > startTotalMins;
              });

              return (
                <div
                  key={slot.id}
                  className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/70 ring-1 ring-slate-200/80 dark:ring-white/10 space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shrink-0 self-start sm:self-auto">
                      <Clock className="w-3.5 h-3.5" />
                      <span>ช่วงที่ {idx + 1}</span>
                    </span>

                    <div className="flex-1 grid grid-cols-2 gap-2.5 items-center">
                      {/* เวลาเริ่มต้น */}
                      <div>
                        <span className="block text-[10px] font-semibold text-slate-400 mb-0.5">
                          เวลาเริ่มต้น
                        </span>
                        <div className="relative">
                          <select
                            aria-label={`เวลาเริ่มต้น ช่วงที่ ${idx + 1}`}
                            value={slot.startTime}
                            onChange={(e) =>
                              onUpdateSlot(slot.id, "startTime", e.target.value)
                            }
                            className="appearance-none w-full pl-3 pr-8 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-base sm:text-sm font-bold font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                          >
                            {THIRTY_MIN_TIME_OPTIONS.slice(0, -1).map((t) => (
                              <option key={t} value={t}>
                                {t} น.
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-2.5" />
                        </div>
                      </div>

                      {/* เวลาสิ้นสุด (แสดงเฉพาะเวลา ไม่มี (+30)) */}
                      <div>
                        <span className="block text-[10px] font-semibold text-slate-400 mb-0.5">
                          เวลาสิ้นสุด
                        </span>
                        <div className="relative">
                          <select
                            aria-label={`เวลาสิ้นสุด ช่วงที่ ${idx + 1}`}
                            value={slot.endTime}
                            onChange={(e) =>
                              onUpdateSlot(slot.id, "endTime", e.target.value)
                            }
                            className="appearance-none w-full pl-3 pr-8 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-base sm:text-sm font-bold font-mono text-indigo-700 dark:text-cyan-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                          >
                            {endOptions.map((t) => (
                              <option key={t} value={t}>
                                {t} น.
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-indigo-500 dark:text-cyan-400 pointer-events-none absolute right-2.5 top-2.5" />
                        </div>
                      </div>
                    </div>

                    {timeSlots.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveSlot(slot.id)}
                        title="ลบช่วงเวลานี้"
                        aria-label="ลบช่วงเวลานี้"
                        className="p-2 rounded-xl text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition cursor-pointer self-end sm:self-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* ปุ่มกดเพิ่มเวลาด่วน +30 นาที / +1 ชม. */}
                  <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1 border-t border-slate-200/60 dark:border-white/10">
                    <span className="text-[11px] text-slate-400 mr-1">
                      เพิ่มเวลาสิ้นสุดด่วน:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSlot(
                          slot.id,
                          "endTime",
                          addMinutesToTimeStr(slot.endTime, 30),
                        )
                      }
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 text-indigo-700 dark:text-cyan-300 ring-1 ring-slate-200/90 dark:ring-white/15 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition cursor-pointer"
                    >
                      +30 นาที
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSlot(
                          slot.id,
                          "endTime",
                          addMinutesToTimeStr(slot.endTime, 60),
                        )
                      }
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 text-indigo-700 dark:text-cyan-300 ring-1 ring-slate-200/90 dark:ring-white/15 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition cursor-pointer"
                    >
                      +1 ชั่วโมง
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {validationError && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-200 font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* ปุ่มกดค้นหาห้องประชุมที่ว่าง */}
        <div className="pt-2">
          <button
            type="button"
            disabled={Boolean(validationError)}
            onClick={onSearchRooms}
            className="w-full py-3.5 px-6 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-indigo-600/25 ring-1 ring-white/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:pointer-events-none"
          >
            <Search className="w-4 h-4" />
            <span>
              {!hasSearched
                ? "ค้นหาห้องประชุมที่ว่าง"
                : isDirtySinceSearch
                  ? "ค้นหาห้องประชุมที่ว่างอีกครั้ง (มีการแก้ไขวัน/เวลา)"
                  : "อัปเดตผลการค้นหาห้องประชุมที่ว่าง"}
            </span>
            <Sparkles className="w-4 h-4 text-cyan-200" />
          </button>
        </div>
      </div>
    </section>
  );
}

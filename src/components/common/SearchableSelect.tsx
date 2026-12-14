"use client";

import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useId,
  useCallback,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { Search, ChevronDown, Check, X } from "lucide-react";

export interface SearchableSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  disabled?: boolean;
}

export interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  required?: boolean;
  disabled?: boolean;
  allowClear?: boolean;
  error?: string;
  icon?: React.ReactNode;
  className?: string;
}

interface DropdownCoords {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
}

const emptySubscribe = () => () => {};
function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function SearchableSelect({
  options,
  value,
  onChange,
  label,
  placeholder = "-- กรุณาเลือก --",
  searchPlaceholder = "พิมพ์คำค้นหา...",
  emptyMessage = "ไม่พบรายการที่ตรงกับคำค้นหา",
  required = false,
  disabled = false,
  allowClear = true,
  error,
  icon,
  className = "",
}: SearchableSelectProps) {
  const isMounted = useIsMounted();
  const listboxId = useId();
  const labelId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [coords, setCoords] = useState<DropdownCoords>({
    top: 0,
    left: 0,
    width: 280,
    openUpward: false,
  });

  const triggerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // รองรับทั้งค่าที่ตรงกับ options และค่าข้อความเดิมที่มีอยู่แล้วในฐานข้อมูล
  const selectedOption = useMemo(() => {
    if (!value) return null;
    const exact = options.find((opt) => opt.value === value);
    if (exact) return exact;
    return { value, label: value };
  }, [options, value]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const matchLabel = opt.label.toLowerCase().includes(q);
      const matchSub = (opt.sublabel || "").toLowerCase().includes(q);
      const matchBadge = (opt.badge || "").toLowerCase().includes(q);
      return matchLabel || matchSub || matchBadge;
    });
  }, [options, query]);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const estimatedDropdownHeight = 310;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    const openUpward =
      spaceBelow < estimatedDropdownHeight && spaceAbove > spaceBelow;

    const width = Math.min(rect.width, viewportWidth - 24);
    const left = Math.max(12, Math.min(rect.left, viewportWidth - width - 12));

    setCoords({
      top: openUpward ? rect.top - 8 : rect.bottom + 8,
      left,
      width,
      openUpward,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);

    const handleReposition = () => updatePosition();
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedInsideTrigger = triggerRef.current?.contains(target);
      const clickedInsideDropdown = dropdownRef.current?.contains(target);

      if (!clickedInsideTrigger && !clickedInsideDropdown) {
        setIsOpen(false);
        setQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleSelectOption = (opt: SearchableSelectOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setIsOpen(false);
    setQuery("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        if (!disabled) {
          setHighlightedIndex(0);
          updatePosition();
          setIsOpen(true);
        }
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
      setQuery("");
      triggerRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0 ? (prev + 1) % filteredOptions.length : 0,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : 0,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredOptions[highlightedIndex];
      if (target && !target.disabled) {
        handleSelectOption(target);
      }
    }
  };

  const activeOptionId =
    isOpen && filteredOptions[highlightedIndex]
      ? `${listboxId}-option-${highlightedIndex}`
      : undefined;

  // zIndex: 99999 เพื่อให้ลอยอยู่เหนือ Modal (z-[9990]) เสมอ
  const dropdownPortal =
    isMounted && isOpen
      ? createPortal(
          <div
            ref={dropdownRef}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              transform: coords.openUpward ? "translateY(-100%)" : undefined,
              zIndex: 99999,
            }}
            className="rounded-2xl bg-white/98 dark:bg-slate-900/98 backdrop-blur-2xl border border-slate-200/95 dark:border-white/15 shadow-[0_24px_60px_-12px_rgba(15,23,42,0.32)] dark:shadow-[0_28px_65px_-12px_rgba(0,0,0,0.9)] overflow-hidden"
          >
            {/* แถบไล่เฉดด้านบน Dropdown */}
            <div className="h-[2px] w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500" />

            {/* ช่องพิมพ์ค้นหา */}
            <div className="p-2.5 border-b border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-slate-950/70">
              <div className="relative">
                <Search className="w-4 h-4 text-indigo-500 dark:text-cyan-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setHighlightedIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  aria-label={searchPlaceholder}
                  placeholder={searchPlaceholder}
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-white/10 text-base sm:text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setHighlightedIndex(0);
                      searchInputRef.current?.focus();
                    }}
                    aria-label="ล้างคำค้นหา"
                    className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* รายการตัวเลือก */}
            <ul
              id={listboxId}
              role="listbox"
              aria-labelledby={label ? labelId : undefined}
              className="max-h-60 overflow-y-auto p-1.5 space-y-0.5"
            >
              {filteredOptions.length === 0 ? (
                <li className="py-8 px-4 text-center text-xs text-slate-400">
                  {emptyMessage}
                </li>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  const isHighlighted = idx === highlightedIndex;

                  return (
                    <li
                      key={opt.value}
                      id={`${listboxId}-option-${idx}`}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={opt.disabled}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => handleSelectOption(opt)}
                      className={`px-3 py-2.5 rounded-xl flex items-center justify-between gap-2.5 text-xs transition-colors ${
                        opt.disabled
                          ? "opacity-45 cursor-not-allowed"
                          : "cursor-pointer"
                      } ${
                        isSelected
                          ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white font-semibold shadow-xs"
                          : isHighlighted
                            ? "bg-indigo-50/95 dark:bg-indigo-500/20 text-slate-900 dark:text-white"
                            : "text-slate-700 dark:text-slate-200 hover:bg-slate-100/85 dark:hover:bg-slate-800/85"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {opt.badge && (
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold font-mono shrink-0 ${
                                isSelected
                                  ? "bg-white/20 text-white"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-cyan-300"
                              }`}
                            >
                              {opt.badge}
                            </span>
                          )}
                          <span className="truncate font-medium">
                            {opt.label}
                          </span>
                        </div>

                        {opt.sublabel && (
                          <p
                            className={`text-[11px] truncate mt-0.5 ${
                              isSelected
                                ? "text-indigo-100"
                                : "text-slate-400 dark:text-slate-400"
                            }`}
                          >
                            {opt.sublabel}
                          </p>
                        )}
                      </div>

                      {isSelected && (
                        <Check className="w-4 h-4 text-white shrink-0" />
                      )}
                    </li>
                  );
                })
              )}
            </ul>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className={`relative w-full ${className}`}>
      {label && (
        <label
          id={labelId}
          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
        >
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Trigger Combobox */}
      <div
        ref={triggerRef}
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? placeholder : undefined}
        aria-activedescendant={activeOptionId}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={handleKeyDown}
        onClick={() => {
          if (!disabled) {
            setIsOpen((prev) => {
              const next = !prev;
              if (next) {
                setHighlightedIndex(0);
                updatePosition();
              } else {
                setQuery("");
              }
              return next;
            });
          }
        }}
        className={`w-full min-h-[42px] px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-2 text-left transition-all select-none ${
          disabled
            ? "opacity-55 cursor-not-allowed bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-white/10"
            : "cursor-pointer bg-slate-50/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800"
        } ${
          error
            ? "border-rose-400 ring-2 ring-rose-500/20"
            : isOpen
              ? "border-indigo-500 ring-2 ring-indigo-500/25 bg-white dark:bg-slate-800"
              : "border-slate-200 dark:border-white/10"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {icon && (
            <span className="text-indigo-500 dark:text-cyan-400 shrink-0">
              {icon}
            </span>
          )}

          {selectedOption ? (
            <div className="min-w-0 flex-1 flex items-center gap-2">
              {selectedOption.badge && (
                <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold font-mono bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-cyan-300 shrink-0">
                  {selectedOption.badge}
                </span>
              )}
              <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white truncate">
                {selectedOption.label}
              </span>
            </div>
          ) : (
            <span className="text-xs sm:text-sm text-slate-400 truncate">
              {placeholder}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {allowClear && selectedOption && !disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
                setQuery("");
              }}
              title="ล้างตัวเลือก"
              aria-label="ล้างตัวเลือก"
              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-indigo-500 dark:text-cyan-300" : ""
            }`}
          />
        </div>
      </div>

      {/* Portal Dropdown */}
      {dropdownPortal}

      {error && (
        <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium mt-1">
          {error}
        </p>
      )}
    </div>
  );
}

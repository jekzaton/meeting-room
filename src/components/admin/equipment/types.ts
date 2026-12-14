export type EquipmentStatusType = "ACTIVE" | "MAINTENANCE";

export interface EquipmentRecord {
  id: string;
  name: string;
  code: string;
  category: string;
  totalQty: number;
  status: EquipmentStatusType;
  _count?: {
    bookings: number;
  };
}

export interface EquipmentFormPayload {
  name: string;
  code: string;
  category: string;
  totalQty: number;
  status: EquipmentStatusType;
}

export const EQUIPMENT_CATEGORIES: {
  name: string;
  gradient: string;
  softBg: string;
  textAccent: string;
}[] = [
  {
    name: "ภาพและเสียง",
    gradient: "from-indigo-600 via-violet-600 to-purple-600",
    softBg: "bg-indigo-50 dark:bg-indigo-500/15 ring-indigo-500/20",
    textAccent: "text-indigo-700 dark:text-indigo-300",
  },
  {
    name: "คอมพิวเตอร์",
    gradient: "from-cyan-500 via-sky-500 to-blue-600",
    softBg: "bg-cyan-50 dark:bg-cyan-500/15 ring-cyan-500/20",
    textAccent: "text-cyan-700 dark:text-cyan-300",
  },
  {
    name: "ระบบเสียง",
    gradient: "from-emerald-500 via-teal-500 to-cyan-600",
    softBg: "bg-emerald-50 dark:bg-emerald-500/15 ring-emerald-500/20",
    textAccent: "text-emerald-700 dark:text-emerald-300",
  },
  {
    name: "สื่อโสตฯ",
    gradient: "from-rose-500 via-pink-600 to-purple-600",
    softBg: "bg-rose-50 dark:bg-rose-500/15 ring-rose-500/20",
    textAccent: "text-rose-700 dark:text-rose-300",
  },
  {
    name: "เครือข่าย",
    gradient: "from-blue-600 via-indigo-600 to-cyan-500",
    softBg: "bg-blue-50 dark:bg-blue-500/15 ring-blue-500/20",
    textAccent: "text-blue-700 dark:text-blue-300",
  },
  {
    name: "อุปกรณ์เสริม",
    gradient: "from-amber-500 via-orange-500 to-rose-500",
    softBg: "bg-amber-50 dark:bg-amber-500/15 ring-amber-500/20",
    textAccent: "text-amber-700 dark:text-amber-300",
  },
];

export function getCategoryStyle(category: string) {
  return (
    EQUIPMENT_CATEGORIES.find((c) => c.name === category) || {
      name: category,
      gradient: "from-indigo-600 via-violet-600 to-cyan-600",
      softBg:
        "bg-slate-100 dark:bg-slate-800 ring-slate-300/60 dark:ring-white/15",
      textAccent: "text-slate-700 dark:text-slate-300",
    }
  );
}

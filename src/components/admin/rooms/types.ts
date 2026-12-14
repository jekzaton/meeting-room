export type RoomStatusType = "AVAILABLE" | "MAINTENANCE";

export interface RoomRecord {
  id: string;
  name: string;
  code: string;
  capacity: number;
  location: string;
  description: string | null;
  images: string[];
  colorTheme: string;
  status: RoomStatusType;
  _count?: {
    bookings: number;
  };
}

export interface RoomFormPayload {
  name: string;
  code: string;
  capacity: number;
  location: string;
  description: string;
  images: string[];
  colorTheme: string;
  status: RoomStatusType;
}

export const ROOM_GRADIENT_PRESETS: {
  label: string;
  value: string;
}[] = [
  {
    label: "Indigo Royal",
    value: "from-indigo-600 via-violet-600 to-purple-600",
  },
  {
    label: "Ocean Cyan",
    value: "from-cyan-500 via-sky-500 to-blue-600",
  },
  {
    label: "Emerald Mint",
    value: "from-emerald-500 via-teal-500 to-cyan-600",
  },
  {
    label: "Sunset Amber",
    value: "from-amber-500 via-orange-500 to-rose-500",
  },
  {
    label: "Deep Sapphire",
    value: "from-blue-600 via-indigo-600 to-cyan-500",
  },
  {
    label: "Rose Magenta",
    value: "from-rose-500 via-pink-600 to-purple-600",
  },
  {
    label: "Executive Slate",
    value: "from-slate-600 via-slate-700 to-slate-800",
  },
];

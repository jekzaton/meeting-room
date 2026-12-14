export type BookingStatusType =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export interface CalendarRoomItem {
  id: string;
  name: string;
  code: string;
  capacity: number;
  location: string;
  images?: string[];
  colorTheme: string;
  status: "AVAILABLE" | "MAINTENANCE";
}

export interface CalendarBookingItem {
  id: string;
  title: string;
  description: string | null;
  startTime: string; // ISO String
  endTime: string; // ISO String
  attendees: number;
  status: BookingStatusType;
  bookedBy: string;
  department: string | null;
  internalPhone: string | null;
  userPhone: string | null;
  roomId: string;
  room: CalendarRoomItem;
  equipments: {
    equipment: {
      id: string;
      name: string;
    };
    quantity: number;
  }[];
}

export const FALLBACK_ROOM_GRADIENTS = [
  "from-indigo-600 via-violet-600 to-purple-600",
  "from-emerald-500 via-teal-500 to-cyan-600",
  "from-sky-500 via-blue-600 to-indigo-600",
  "from-amber-500 via-orange-500 to-rose-500",
  "from-rose-500 via-pink-600 to-purple-600",
  "from-teal-500 via-emerald-600 to-green-600",
];

export function resolveRoomGradient(
  room: CalendarRoomItem,
  roomIndex: number,
): string {
  if (room.colorTheme && room.colorTheme.trim().startsWith("from-")) {
    return room.colorTheme.trim();
  }
  return FALLBACK_ROOM_GRADIENTS[roomIndex % FALLBACK_ROOM_GRADIENTS.length];
}

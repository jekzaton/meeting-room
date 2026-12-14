export type BookingStatusType =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export interface BookingRoomItem {
  id: string;
  name: string;
  code: string;
  capacity: number;
  location: string;
  description: string | null;
  images: string[];
  colorTheme: string;
  status: "AVAILABLE" | "MAINTENANCE";
}

export interface TimeSlotInput {
  id: string;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
}

export interface ExistingBookingSlot {
  id: string;
  title: string;
  startTime: string; // ISO String
  endTime: string; // ISO String
  status: BookingStatusType;
  bookedBy: string;
  department: string | null;
  internalPhone?: string | null;
  mobilePhone?: string | null;
  roomId: string;
  userId: string | null;
  room: {
    id: string;
    name: string;
    code: string;
    colorTheme: string;
  };
}

export interface EquipmentSelectItem {
  id: string;
  name: string;
  code: string;
  category: string;
  totalQty: number;
}

export interface DepartmentSelectItem {
  dep_id: number;
  dep_name: string;
  dep_phone: string | null;
}

// สร้างตัวเลือกเวลาทุก ๆ 30 นาที (06:00 - 22:30)
export const THIRTY_MIN_TIME_OPTIONS: string[] = (() => {
  const list: string[] = [];
  for (let h = 6; h <= 22; h++) {
    const hh = String(h).padStart(2, "0");
    list.push(`${hh}:00`, `${hh}:30`);
  }
  return list;
})();

// บวกเวลาเพิ่มทีละ N นาที (ค่าเริ่มต้น +30 นาที)
export function addMinutesToTimeStr(
  timeStr: string,
  minutesToAdd = 30,
): string {
  const [hh, mm] = timeStr.split(":").map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return "09:00";
  const totalMins = Math.min(23 * 60 + 30, hh * 60 + mm + minutesToAdd);
  const nextH = String(Math.floor(totalMins / 60)).padStart(2, "0");
  const nextM = String(totalMins % 60).padStart(2, "0");
  return `${nextH}:${nextM}`;
}

export function combineLocalDateTime(
  dateStr: string,
  timeStr: string,
): Date | null {
  if (!dateStr || !timeStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

export function buildScheduleIntervals(
  startDate: string,
  endDate: string,
  timeSlots: TimeSlotInput[],
): { start: Date; end: Date; dateStr: string; slot: TimeSlotInput }[] {
  if (!startDate || !endDate || timeSlots.length === 0) return [];

  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);
  if (!sy || !sm || !sd || !ey || !em || !ed) return [];

  const startDay = new Date(sy, sm - 1, sd);
  const endDay = new Date(ey, em - 1, ed);
  if (endDay < startDay) return [];

  const intervals: {
    start: Date;
    end: Date;
    dateStr: string;
    slot: TimeSlotInput;
  }[] = [];

  const cursor = new Date(startDay);
  let safetyCounter = 0;
  while (cursor <= endDay && safetyCounter < 60) {
    const yyyy = cursor.getFullYear();
    const mm = String(cursor.getMonth() + 1).padStart(2, "0");
    const dd = String(cursor.getDate()).padStart(2, "0");
    const dateStr = `${yyyy}-${mm}-${dd}`;

    for (const slot of timeSlots) {
      const s = combineLocalDateTime(dateStr, slot.startTime);
      const e = combineLocalDateTime(dateStr, slot.endTime);
      if (s && e && e > s) {
        intervals.push({ start: s, end: e, dateStr, slot });
      }
    }

    cursor.setDate(cursor.getDate() + 1);
    safetyCounter++;
  }

  return intervals;
}

export type BookingStatusType =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export interface RoomOption {
  id: string;
  name: string;
  code: string;
  capacity: number;
  location: string;
  status: string;
  colorTheme: string;
}

export interface EquipmentOption {
  id: string;
  name: string;
  code: string;
  category: string;
  totalQty: number;
}

export interface BookingRecord {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  attendees: number;
  status: BookingStatusType;
  bookedBy: string;
  department: string | null;
  roomId: string;
  room: RoomOption;
  equipments: {
    equipment: {
      id: string;
      name: string;
      code?: string;
    };
  }[];
}

export interface BookingFormPayload {
  title: string;
  description: string;
  roomId: string;
  startTime: string;
  endTime: string;
  attendees: number;
  bookedBy: string;
  department: string;
  status: "PENDING" | "APPROVED";
  equipmentIds: string[];
}

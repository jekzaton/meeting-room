export type BookingStatusType =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type ManageStatusFilter =
  | "ALL"
  | "PENDING"
  | "APPROVED"
  | "REJECTED_CANCELLED";

export interface ManageRoomOption {
  id: string;
  name: string;
  code: string;
  capacity: number;
  location: string;
  status: "AVAILABLE" | "MAINTENANCE";
  colorTheme: string;
}

export interface ManageEquipmentOption {
  id: string;
  name: string;
  code: string;
  category: string;
  totalQty: number;
}

export interface ManageDepartmentOption {
  dep_id: number;
  dep_name: string;
  dep_phone: string | null;
}

export interface ManageBookingRecord {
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
  mobilePhone: string | null;
  roomId: string;
  room: ManageRoomOption;
  equipments: {
    quantity: number;
    equipment: {
      id: string;
      name: string;
      code?: string;
    };
  }[];
  createdAt: string;
}

export interface EditBookingPayload {
  title: string;
  description: string | null;
  roomId: string;
  startTime: string;
  endTime: string;
  attendees: number;
  bookedBy: string;
  department: string | null;
  internalPhone: string | null;
  mobilePhone: string | null;
  status: BookingStatusType;
  equipments: {
    equipmentId: string;
    quantity: number;
  }[];
}

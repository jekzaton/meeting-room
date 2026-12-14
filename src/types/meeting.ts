export interface Room {
  id: string;
  name: string;
  code: string;
  capacity: number;
  location: string;
  description?: string | null;
  colorTheme: string;
  status: "AVAILABLE" | "MAINTENANCE";
  images?: string[];
}

export interface Equipment {
  id: string;
  name: string;
  code: string;
  category: string;
  totalQty: number;
  status: string;
}

export interface Booking {
  id: string;
  title: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  attendees: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  bookedBy: string;
  department?: string | null;
  roomId: string;
  room: Room;
  equipments: {
    equipment: {
      id: string;
      name: string;
    };
    quantity?: number;
  }[];
}

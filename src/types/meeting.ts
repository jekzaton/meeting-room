export interface Room {
  id: string;
  name: string;
  code: string;
  capacity: number;
  location: string;
  description?: string | null;
  colorTheme: string;
  status: "AVAILABLE" | "MAINTENANCE";
<<<<<<< HEAD
  images?: string[];
=======
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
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
<<<<<<< HEAD
  equipments: {
    equipment: {
      id: string;
      name: string;
    };
    quantity?: number;
  }[];
=======
  equipments: { equipment: { id: string; name: string } }[];
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
}

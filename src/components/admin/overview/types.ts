export interface SerializedBooking {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  attendees: number;
  status: string;
  bookedBy: string;
  department: string | null;
  room: {
    name: string;
    code: string;
    colorTheme: string;
  };
}

export interface SerializedRoom {
  id: string;
  name: string;
  code: string;
  capacity: number;
  location: string;
  status: string;
  colorTheme: string;
}

export interface AdminDashboardStats {
  totalRooms: number;
  availableRooms: number;
  totalEquipments: number;
  totalUsers: number;
  pendingBookings: number;
  approvedBookings: number;
  todayBookings: number;
}

export interface AdminDashboardOverviewProps {
  userName: string;
  isAdmin: boolean;
  stats: AdminDashboardStats;
  pendingList: SerializedBooking[];
  upcomingList: SerializedBooking[];
  rooms: SerializedRoom[];
}

export interface LineNotifyConfigRecord {
  id: string;
  name: string;
  endpointUrl: string;
  clientKey: string;
  secretKey: string;
  isEnabled: boolean;
  notifyOnNewBooking: boolean;
  notifyOnApproved: boolean;
  lastTestedAt: string | null;
  lastTestStatus: string | null;
  lastTestMessage: string | null;
}

export interface LineSampleBookingOption {
  id: string;
  title: string;
  roomCode: string;
  roomName: string;
  startTime: string;
  endTime: string;
  attendees: number;
  bookedBy: string;
  department: string | null;
  internalPhone: string | null;
  mobilePhone: string | null;
  description: string | null;
  status: "PENDING" | "APPROVED";
  equipments: { name: string; quantity: number }[];
}

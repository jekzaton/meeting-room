import { apiClient } from "@/lib/axios";
import type {
  BookingRecord,
  BookingFormPayload,
  BookingStatusType,
} from "@/components/admin/bookings/types";
import type {
  RoomRecord,
  RoomFormPayload,
  RoomStatusType,
} from "@/components/admin/rooms/types";
import type {
  EquipmentRecord,
  EquipmentFormPayload,
  EquipmentStatusType,
} from "@/components/admin/equipment/types";

export const meetingService = {
  // ==================== BOOKINGS ====================
  async getBookings(params?: { roomId?: string; status?: string }) {
    const { data } = await apiClient.get<BookingRecord[]>("/bookings", {
      params,
    });
    return data;
  },

  async createBooking(payload: BookingFormPayload) {
    const { data } = await apiClient.post<BookingRecord>("/bookings", payload);
    return data;
  },

  async updateBooking(id: string, payload: Partial<BookingFormPayload>) {
    const { data } = await apiClient.patch<BookingRecord>(
      `/bookings/${id}`,
      payload,
    );
    return data;
  },

  async updateBookingStatus(id: string, status: BookingStatusType) {
    const { data } = await apiClient.patch<BookingRecord>(`/bookings/${id}`, {
      status,
    });
    return data;
  },

  async deleteBooking(id: string) {
    await apiClient.delete(`/bookings/${id}`);
  },

  // ==================== ROOMS & IMAGE UPLOAD ====================
  async getRooms() {
    const { data } = await apiClient.get<RoomRecord[]>("/rooms");
    return data;
  },

  async createRoom(payload: RoomFormPayload) {
    const { data } = await apiClient.post<RoomRecord>("/rooms", payload);
    return data;
  },

  async updateRoom(id: string, payload: Partial<RoomFormPayload>) {
    const { data } = await apiClient.patch<RoomRecord>(`/rooms/${id}`, payload);
    return data;
  },

  async updateRoomStatus(id: string, status: RoomStatusType) {
    const { data } = await apiClient.patch<RoomRecord>(`/rooms/${id}`, {
      status,
    });
    return data;
  },

  async deleteRoom(id: string) {
    await apiClient.delete(`/rooms/${id}`);
  },

  async uploadRoomImages(files: File[]) {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const { data } = await apiClient.post<{ urls: string[] }>(
      "/rooms/upload",
      formData,
      {
        timeout: 60000,
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return data.urls;
  },

  async cleanupRoomImages(urls: string[]) {
    await apiClient.delete("/rooms/upload", { data: { urls } });
  },

  // ==================== EQUIPMENT ====================
  async getEquipments() {
    const { data } = await apiClient.get<EquipmentRecord[]>("/equipment");
    return data;
  },

  async createEquipment(payload: EquipmentFormPayload) {
    const { data } = await apiClient.post<EquipmentRecord>(
      "/equipment",
      payload,
    );
    return data;
  },

  async updateEquipment(id: string, payload: Partial<EquipmentFormPayload>) {
    const { data } = await apiClient.patch<EquipmentRecord>(
      `/equipment/${id}`,
      payload,
    );
    return data;
  },

  async updateEquipmentStatus(id: string, status: EquipmentStatusType) {
    const { data } = await apiClient.patch<EquipmentRecord>(
      `/equipment/${id}`,
      { status },
    );
    return data;
  },

  async deleteEquipment(id: string) {
    await apiClient.delete(`/equipment/${id}`);
  },
};

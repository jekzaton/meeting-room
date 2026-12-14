import { apiClient } from "@/lib/axios";
import type {
  PositionRecord,
  PositionFormPayload,
} from "@/components/admin/positions/types";

export const positionService = {
  async getPositions() {
    const { data } = await apiClient.get<PositionRecord[]>("/org/positions");
    return data;
  },

  async createPosition(payload: PositionFormPayload) {
    const { data } = await apiClient.post<PositionRecord>(
      "/org/positions",
      payload,
    );
    return data;
  },

  async updatePosition(psId: number, payload: Partial<PositionFormPayload>) {
    const { data } = await apiClient.patch<PositionRecord>(
      `/org/positions/${psId}`,
      payload,
    );
    return data;
  },

  async deletePosition(psId: number) {
    await apiClient.delete(`/org/positions/${psId}`);
  },
};

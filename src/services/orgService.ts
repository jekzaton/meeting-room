import { apiClient } from "@/lib/axios";
import type {
  DepartmentFormPayload,
  DepartmentRecord,
} from "@/components/admin/departments/types";

export type OrgResourceType = "departments" | "positions";

export interface PersonDbConnectPayload {
  host?: string;
  port?: number | string;
  user?: string;
  username?: string;
  password?: string;
  database?: string;
  defaultPassword?: string;
  [key: string]: unknown;
}

export type OrgItemPayload =
  | DepartmentFormPayload
  | Record<string, unknown>
  | object;

export const orgService = {
  // ===== Generic Resource Methods =====
  async getAll<T = unknown>(resource: OrgResourceType): Promise<T[]> {
    const { data } = await apiClient.get(`/org/${resource}`);
    return Array.isArray(data) ? data : (data?.data ?? data?.items ?? []);
  },

  async create<T = unknown>(
    resource: OrgResourceType,
    payload: OrgItemPayload,
  ): Promise<T> {
    const { data } = await apiClient.post(`/org/${resource}`, payload);
    return data?.data ?? data;
  },

  async update<T = unknown>(
    resource: OrgResourceType,
    id: string | number,
    payload: OrgItemPayload,
  ): Promise<T> {
    try {
      const { data } = await apiClient.patch(`/org/${resource}/${id}`, payload);
      return data?.data ?? data;
    } catch {
      const { data } = await apiClient.put(`/org/${resource}/${id}`, payload);
      return data?.data ?? data;
    }
  },

  async remove(resource: OrgResourceType, id: string | number): Promise<void> {
    await apiClient.delete(`/org/${resource}/${id}`);
  },

  async resync<T = unknown>(
    resource: OrgResourceType,
    payload?: PersonDbConnectPayload | Record<string, unknown>,
  ): Promise<T> {
    const { data } = await apiClient.post(
      `/org/${resource}/resync`,
      payload ?? {},
      { timeout: 45000 },
    );
    return data;
  },

  // ===== Departments Shortcuts =====
  async getDepartments<T = DepartmentRecord>(): Promise<T[]> {
    return orgService.getAll<T>("departments");
  },

  async createDepartment<T = DepartmentRecord>(
    payload: OrgItemPayload,
  ): Promise<T> {
    return orgService.create<T>("departments", payload);
  },

  async updateDepartment<T = DepartmentRecord>(
    id: string | number,
    payload: OrgItemPayload,
  ): Promise<T> {
    return orgService.update<T>("departments", id, payload);
  },

  async deleteDepartment(id: string | number): Promise<void> {
    return orgService.remove("departments", id);
  },

  async resyncDepartments<T = unknown>(
    payload?: PersonDbConnectPayload | Record<string, unknown>,
  ): Promise<T> {
    return orgService.resync<T>("departments", payload);
  },

  // ===== Positions Shortcuts =====
  async getPositions<T = unknown>(): Promise<T[]> {
    return orgService.getAll<T>("positions");
  },

  async createPosition<T = unknown>(payload: OrgItemPayload): Promise<T> {
    return orgService.create<T>("positions", payload);
  },

  async updatePosition<T = unknown>(
    id: string | number,
    payload: OrgItemPayload,
  ): Promise<T> {
    return orgService.update<T>("positions", id, payload);
  },

  async deletePosition(id: string | number): Promise<void> {
    return orgService.remove("positions", id);
  },

  async resyncPositions<T = unknown>(
    payload?: PersonDbConnectPayload | Record<string, unknown>,
  ): Promise<T> {
    return orgService.resync<T>("positions", payload);
  },
};

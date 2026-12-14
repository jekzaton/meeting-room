import { apiClient } from "@/lib/axios";
import type {
<<<<<<< HEAD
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
=======
  DepartmentRecord,
  DepartmentFormPayload,
} from "@/components/admin/departments/types";
import type {
  OrgMasterRecord,
  OrgMasterFormPayload,
  OrgResourceType,
} from "@/components/admin/org-master/types";
import type { PersonDbSummary } from "@/components/admin/common/PersonDbResyncModal";

export interface PersonDbConnectPayload {
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
  defaultPassword?: string;
}

export const orgService = {
  // ==================== DEPARTMENTS (dep_id, dep_name, dep_phone) ====================
  async getDepartments() {
    const { data } =
      await apiClient.get<DepartmentRecord[]>("/org/departments");
    return data;
  },

  async createDepartment(payload: DepartmentFormPayload) {
    const { data } = await apiClient.post<DepartmentRecord>(
      "/org/departments",
      payload,
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
    );
    return data;
  },

<<<<<<< HEAD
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
=======
  async updateDepartment(
    depId: number,
    payload: Partial<DepartmentFormPayload>,
  ) {
    const { data } = await apiClient.patch<DepartmentRecord>(
      `/org/departments/${depId}`,
      payload,
    );
    return data;
  },

  async deleteDepartment(depId: number) {
    await apiClient.delete(`/org/departments/${depId}`);
  },

  async resyncDepartments(payload?: PersonDbConnectPayload) {
    const { data } = await apiClient.post<{
      success: boolean;
      summary: PersonDbSummary;
    }>("/org/departments/resync", payload ?? {}, { timeout: 45000 });
    return data;
  },

  // ==================== POSITIONS & POSITION TYPES ====================
  async getOrgItems(resource: OrgResourceType) {
    const { data } = await apiClient.get<OrgMasterRecord[]>(`/org/${resource}`);
    return data;
  },

  async createOrgItem(
    resource: OrgResourceType,
    payload: OrgMasterFormPayload,
  ) {
    const { data } = await apiClient.post<OrgMasterRecord>(
      `/org/${resource}`,
      payload,
    );
    return data;
  },

  async updateOrgItem(
    resource: OrgResourceType,
    id: string,
    payload: Partial<OrgMasterFormPayload>,
  ) {
    const { data } = await apiClient.patch<OrgMasterRecord>(
      `/org/${resource}/${id}`,
      payload,
    );
    return data;
  },

  async deleteOrgItem(resource: OrgResourceType, id: string) {
    await apiClient.delete(`/org/${resource}/${id}`);
  },

  async resyncOrgResource(
    resource: OrgResourceType,
    payload?: PersonDbConnectPayload,
  ) {
    const { data } = await apiClient.post<{
      success: boolean;
      summary: PersonDbSummary;
    }>(`/org/${resource}/resync`, payload ?? {}, { timeout: 45000 });
    return data;
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  },
};

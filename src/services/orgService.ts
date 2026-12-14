import { apiClient } from "@/lib/axios";
import type {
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
    );
    return data;
  },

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
  },
};

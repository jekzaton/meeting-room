import { apiClient } from "@/lib/axios";
import type {
  AdminRecord,
  UserRecord,
  UserFormPayload,
  AccountTableType,
} from "@/components/admin/users/types";
import type { PersonDbSummary } from "@/components/admin/common/PersonDbResyncModal";
import type { PersonDbConnectPayload } from "./orgService";

export const userService = {
  async getAccounts() {
    const { data } = await apiClient.get<{
      admins: AdminRecord[];
      users: UserRecord[];
    }>("/users");
    return data;
  },

  async createAccount(payload: UserFormPayload) {
    const { data } = await apiClient.post<{
      accountTable: AccountTableType;
      record: AdminRecord | UserRecord;
    }>("/users", payload);
    return data;
  },

  async updateAccount(
    id: string,
    payload: Partial<UserFormPayload> & { accountTable: AccountTableType },
  ) {
    const { data } = await apiClient.patch<{
      accountTable: AccountTableType;
      record: AdminRecord | UserRecord;
    }>(`/users/${id}`, payload);
    return data;
  },

  async deleteAccount(id: string, accountTable: AccountTableType) {
    await apiClient.delete(`/users/${id}`, {
      params: { table: accountTable },
    });
  },

  async resyncAccounts(payload?: PersonDbConnectPayload) {
    const { data } = await apiClient.post<{
      success: boolean;
      summary: PersonDbSummary;
    }>("/users/resync", payload ?? {}, { timeout: 45000 });
    return data;
  },
};

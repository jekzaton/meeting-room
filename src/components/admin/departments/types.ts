export type DepartmentStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export interface DepartmentRecord {
  dep_id: number;
  dep_name: string;
  dep_phone: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DepartmentFormPayload {
  dep_name: string;
  dep_phone: string;
  isActive: boolean;
}

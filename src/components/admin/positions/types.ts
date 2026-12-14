export type PositionStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export interface PositionRecord {
  ps_id: number;
  ps_name: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PositionFormPayload {
  ps_name: string;
  isActive: boolean;
}

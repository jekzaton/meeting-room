export type AccountTableType = "ADMIN" | "USER";
export type AuthProviderType = "LOCAL" | "PROVIDER_ID";

export interface DepartmentOption {
  dep_id: number;
  dep_name: string;
  dep_phone: string | null;
}

export interface PositionOption {
  ps_id: number;
  ps_name: string;
}

export interface AdminRecord {
  id: string;
  username: string;
  fullName: string;
  email: string | null;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface UserRecord {
  id: string;
  ac_cid: string | null;
  username: string | null;
  providerId: string | null;
  ac_pname: string | null;
  ac_fname: string | null;
  ac_lname: string | null;
  fullName: string;
  ac_phone_number: string | null;
  email: string | null;
  dep_id: number | null;
  department?: DepartmentOption | null;
  ps_id: number | null;
  positionRef?: PositionOption | null;
  position: string | null;
  hcode: string | null;
  hnameTh: string | null;
  authType: AuthProviderType;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  _count?: {
    bookings: number;
  };
}

export interface UnifiedAccountRow {
  id: string;
  accountTable: AccountTableType;
  ac_cid: string | null;
  username: string | null;
  providerId: string | null;
  ac_pname: string | null;
  ac_fname: string | null;
  ac_lname: string | null;
  fullName: string;
  ac_phone_number: string | null;
  email: string | null;
  dep_id: number | null;
  dep_name: string | null;
  ps_id: number | null;
  ps_name: string | null;
  authType: AuthProviderType;
  isActive: boolean;
  bookingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserFormPayload {
  targetTable: AccountTableType;
  ac_cid: string;
  username: string;
  password: string;
  ac_pname: string;
  ac_fname: string;
  ac_lname: string;
  fullName: string;
  ac_phone_number: string;
  email: string;
  dep_id: number | null;
  ps_id: number | null;
  isActive: boolean;
}

export type UserRole = "pet_owner" | "center_admin" | "system_admin";
export type CenterType = "vet" | "grooming" | "boarding" | "daycare";

export interface User {
  id: number;
  full_name: string;
  username: string;
  email: string;
  role: UserRole;
  center_type: CenterType | null;
  phone?: string | null;
  photo_url?: string | null;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface RegisterRequest {
  full_name: string;
  username: string;
  email: string;
  password: string;
  role: "pet_owner" | "center_admin";
  center_type?: CenterType;
}

export interface RegisterResponse extends User {}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  user: User;
}

export interface RefreshResponse {
  access_token: string;
  token_type: "bearer";
}

export interface UpdateMeRequest {
  full_name?: string;
  username?: string;
  email?: string;
  phone?: string | null;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface AdminUser {
  id: number;
  full_name: string;
  username: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  phone?: string | null;
  center_type?: CenterType | null;
}

export interface ToggleUserActiveResponse {
  is_active: boolean;
}

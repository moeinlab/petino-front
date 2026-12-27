import type { CenterType, UserRole } from "./auth";
import type { PetGender, PetSpecies } from "./pet";
import type { PaymentMethod } from "./center";
import type { Paginated } from "./common";
import type { PaymentType } from "./reservation";

export interface AdminOwner {
  id: number;
  full_name: string;
  username: string;
  email: string;
  phone: string | null;
  photo_url?: string | null;
}

export interface AdminCenter {
  id: number;
  owner_id: number;
  type: CenterType | string;
  name: string;
  description: string;
  phone: string;
  address_text: string;
  city: string;
  photo_url: string | null;
  status: string;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  owner: AdminOwner;
  documents: Array<{ id: number; doc_type: string; file_url: string; uploaded_at: string }>;
  working_hours: Array<{
    day_of_week: number;
    open_time: string;
    close_time: string;
    is_closed: boolean;
  }>;
  services: Array<{
    id: number;
    name: string;
    description: string;
    photo_url: string | null;
    price: number;
    duration_minutes: number | null;
    capacity_per_slot: number | null;
    daily_capacity: number | null;
    payment_methods: string[];
    acceptance_conditions: string;
    is_active: boolean;
  }>;
}

export interface AdminCenterCreate {
  owner_id: number;
  type: CenterType;
  name: string;
  description: string;
  phone: string;
  address_text: string;
  city: string;
}

export type AdminCenterPatch = Partial<Omit<AdminCenterCreate, "owner_id">> & {
  rejection_reason?: string | null;
};

export interface AdminCenterParams {
  name?: string;
  city?: string;
  type?: CenterType;
  status?: string;
  owner_id?: number;
  page?: number;
  limit?: number;
}

export interface AdminService {
  id: number;
  center_id: number;
  name: string;
  description: string;
  price: number;
  duration_minutes: number | null;
  capacity_per_slot: number | null;
  daily_capacity?: number | null;
  payment_methods: PaymentMethod[];
  acceptance_conditions: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  center: Record<string, unknown>;
}

export interface AdminServiceCreate {
  center_id: number;
  name: string;
  description: string;
  price: number;
  duration_minutes?: number | null;
  capacity_per_slot?: number | null;
  daily_capacity?: number | null;
  payment_methods: PaymentMethod[];
  acceptance_conditions?: string;
}

export type AdminServicePatch = Partial<Omit<AdminServiceCreate, "center_id">> & {
  is_active?: boolean;
};

export interface AdminServiceParams {
  center_id?: number;
  city?: string;
  name?: string;
  is_active?: boolean;
  page?: number;
  limit?: number;
}

export interface AdminUserRecord {
  id: number;
  full_name: string;
  username: string;
  email: string;
  phone: string | null;
  role: UserRole;
  center_type: CenterType | null;
  is_active: boolean;
  created_at: string;
}

export interface AdminUserCreate {
  full_name: string;
  username: string;
  email: string;
  phone?: string | null;
  password: string;
  role: UserRole;
  center_type?: CenterType | null;
}

export interface AdminUserPatch {
  full_name?: string | null;
  username?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: UserRole | null;
  center_type?: CenterType | null;
}

export interface AdminUserParams {
  role?: UserRole;
  is_active?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface AdminPetOwner {
  id: number;
  full_name: string;
  username: string;
  email: string;
  phone: string | null;
}

export interface AdminPet {
  id: number;
  name: string;
  species: PetSpecies;
  breed: string | null;
  birth_date: string | null;
  gender: PetGender;
  weight_kg: number | null;
  photo_url: string | null;
  notes: string | null;
  is_deleted: boolean;
  owner: AdminPetOwner;
}

export interface AdminPetCreate {
  owner_id: number;
  name: string;
  species: PetSpecies;
  gender: PetGender;
  breed?: string | null;
  birth_date?: string | null;
  weight_kg?: number | null;
  photo_url?: string | null;
  notes?: string | null;
}

export type AdminPetPatch = Partial<Omit<AdminPetCreate, "owner_id">>;

export interface AdminPetParams {
  owner_id?: number;
  species?: string;
  is_deleted?: boolean;
  page?: number;
  limit?: number;
}

/**
 * The OpenAPI schema intentionally leaves reservation list/detail sub-objects
 * open-ended (additionalProperties: true). Keep them opaque until the backend
 * publishes their concrete properties.
 */
export type AdminReservation = Record<string, unknown>;

export interface AdminReservationDetail {
  id: number;
  status: string;
  slot_start?: string | null;
  slot_end?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  total_price: number;
  prepayment_amount: number;
  paid_amount: number | null;
  payment_type: PaymentType;
  created_at: string;
  center: Record<string, unknown>;
  service: Record<string, unknown>;
  pet: Record<string, unknown>;
  owner: Record<string, unknown>;
  payments?: Array<Record<string, unknown>>;
}

export interface AdminReservationParams {
  center_id?: number;
  user_id?: number;
  pet_id?: number;
  status?: string;
  date_from?: string;
  date_to?: string;
  payment_status?: string;
  page?: number;
  limit?: number;
}

export type AdminCenterPage = Paginated<AdminCenter>;
export type AdminServicePage = Paginated<AdminService>;
export type AdminUserPage = Paginated<AdminUserRecord>;
export type AdminPetPage = Paginated<AdminPet>;
export type AdminReservationPage = Paginated<AdminReservation>;

export interface CenterAdminReservation {
  id: number;
  status: string;
  slot_start?: string | null;
  slot_end?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  total_price: number;
  prepayment_amount: number;
  paid_amount: number | null;
  payment_type: PaymentType;
  created_at: string;
  service: Record<string, unknown>;
  pet: {
    id: number;
    name: string;
    species: string;
    breed: string | null;
    birth_date: string | null;
    gender: string;
    weight_kg: number | null;
    notes: string | null;
  };
  /** Confirmed by the center-admin reservation payload. */
  owner: { id: number; full_name: string; phone: string | null };
}

export type CenterAdminReservationPage = Paginated<CenterAdminReservation>;

import type { CenterType } from "./auth";

export type CenterStatus = "draft" | "pending_review" | "approved" | "rejected";
export type PaymentMethod = "online" | "in_person";

export interface CenterCard {
  id: number;
  name: string;
  type: CenterType;
  city: string;
  address_text: string;
  photo_url: string | null;
  rating_avg: number | null;
  rating_count: number;
}

export interface WorkingHour {
  day_of_week: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  open_time: string;
  close_time: string;
  is_closed: boolean;
}

export interface CenterDetail {
  id: number;
  name: string;
  type: CenterType;
  description: string;
  phone: string;
  address_text: string;
  city: string;
  photo_url: string | null;
  rating_avg: number | null;
  rating_count: number;
  working_hours: WorkingHour[];
  acceptance_conditions: string;
}

export interface CenterDocument {
  id: number;
  doc_type: string;
  file_url: string;
  uploaded_at: string;
}

export interface CenterAdminCenter {
  id: number;
  type: CenterType;
  name: string;
  description: string;
  phone: string;
  address_text: string;
  city: string;
  photo_url: string | null;
  status: CenterStatus;
  rejection_reason: string | null;
  documents: CenterDocument[];
}

export interface PublicService {
  id: number;
  center_id: number;
  name: string;
  description: string;
  photo_url: string | null;
  price: number;
  duration_minutes: number | null;
  capacity_per_slot: number | null;
  daily_capacity: number | null;
  payment_methods: PaymentMethod[];
}

export interface CenterAdminService extends PublicService {
  acceptance_conditions: string;
  is_active: boolean;
}

export interface AvailabilitySlot {
  start_time: string;
  end_time: string;
  is_available: boolean;
}

export interface DailyCapacityAvailability {
  date: string;
  capacity: number;
  reserved_count: number;
  is_available: boolean;
}

export interface AvailabilityResponse {
  date?: string | null;
  slots: AvailabilitySlot[];
  start_date?: string | null;
  end_date?: string | null;
  is_available?: boolean | null;
  daily_capacities?: DailyCapacityAvailability[];
}

export interface CreateCenterRequest {
  type: CenterType;
  name: string;
  description: string;
  phone: string;
  address_text: string;
  city: string;
}

export type UpdateCenterRequest = Partial<CreateCenterRequest>;

export interface CreateServiceRequest {
  name: string;
  description: string;
  price: number;
  duration_minutes?: number | null;
  capacity_per_slot?: number | null;
  daily_capacity?: number | null;
  payment_methods: PaymentMethod[];
  acceptance_conditions: string;
}

export type UpdateServiceRequest = Partial<CreateServiceRequest>;

export interface BlockedSlot {
  id: number;
  service_id: number;
  start_time: string;
  end_time: string;
  reason: string | null;
}

export interface CreateBlockedSlotRequest {
  service_id: number;
  start_time: string;
  end_time: string;
  reason?: string;
}

export interface CenterListParams {
  type?: CenterType;
  city?: string;
  open_now?: boolean;
  page?: number;
  limit?: number;
}

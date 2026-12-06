export type PaymentType = "full" | "prepayment";

export type ReservationStatus =
  | "pending_payment"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "expired"
  | "refund_needed";

export interface ReservationCenter {
  id: number;
  name: string;
  phone: string;
}

export interface ReservationService {
  id: number;
  name: string;
  price: number;
}

export interface ReservationPet {
  id: number;
  name: string;
}

export interface Reservation {
  id: number;
  status: ReservationStatus;
  center: ReservationCenter;
  service: ReservationService;
  pet: ReservationPet;
  slot_start?: string | null;
  slot_end?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  total_price: number;
  prepayment_amount: number;
  paid_amount: number | null;
  payment_type: PaymentType;
  hold_expires_at: string | null;
  cancel_reason: string | null;
  created_at: string;
}

export interface CreateReservationRequest {
  service_id: number;
  pet_id: number;
  slot_start?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

export interface VerifyPaymentRequest {
  gateway_token: string;
  success: boolean;
}

export interface VerifyPaymentResponse {
  status: "confirmed" | "refund_needed";
  reservation: Reservation;
}

export interface CancelReservationResponse {
  status: "cancelled";
  refund_amount: number;
  refund_percentage: 0 | 40 | 80;
}

export interface CancelReservationRequest {
  reason?: string;
}

export interface PayReservationResponse {
  payment_url: string;
}

import { api } from "./client";
import type {
  CancelReservationResponse,
  CreateReservationRequest,
  Paginated,
  PayReservationResponse,
  PaymentType,
  Reservation,
  ReservationStatus,
  VerifyPaymentRequest,
  VerifyPaymentResponse,
} from "../types";

export interface ReservationListParams {
  status?: ReservationStatus;
  page?: number;
  limit?: number;
}

export const reservationsApi = {
  list: (params: ReservationListParams = {}) => api.get<Paginated<Reservation>>("/reservations", { params }),
  get: (id: number) => api.get<Reservation>(`/reservations/${id}`),
  create: (data: CreateReservationRequest) => api.post<Reservation>("/reservations", data),
  pay: (id: number, payment_type: PaymentType) => api.post<PayReservationResponse>(`/reservations/${id}/pay`, { payment_type }),
  verify: (id: number, data: VerifyPaymentRequest) =>
    api.post<VerifyPaymentResponse>(`/reservations/${id}/verify-payment`, data),
  cancel: (id: number, reason?: string) =>
    api.post<CancelReservationResponse>(`/reservations/${id}/cancel`, reason ? { reason } : {}),
};

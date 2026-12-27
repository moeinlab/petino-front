import { api } from "./client";
import type {
  BlockedSlot,
  CenterAdminCenter,
  CenterAdminService,
  CenterAdminReservation,
  CenterAdminReservationPage,
  CreateBlockedSlotRequest,
  CreateCenterRequest,
  CreateServiceRequest,
  ItemsResponse,
  Paginated,
  Reservation,
  ReservationStatus,
  UpdateCenterRequest,
  UpdateServiceRequest,
  WorkingHour,
  DailyCapacity,
  DailyCapacityCreate,
  DailyCapacityPatch,
  DailyCapacityBulk,
  DailyCapacityBulkResponse,
  DailyCapacityPage,
} from "../types";

export interface CenterAdminReservationParams {
  status?: ReservationStatus;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export const centerAdminApi = {
  center: () => api.get<CenterAdminCenter>("/center-admin/center"),
  createCenter: (data: CreateCenterRequest) => api.post<CenterAdminCenter>("/center-admin/center", data),
  updateCenter: (data: UpdateCenterRequest) => api.patch<CenterAdminCenter>("/center-admin/center", data),
  submit: () => api.post<{ status: "pending_review" }>("/center-admin/center/submit"),
  uploadCenterPhoto: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<CenterAdminCenter>("/center-admin/center/photo", body, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  deleteCenterPhoto: () => api.delete<CenterAdminCenter>("/center-admin/center/photo"),
  uploadDocument: (file: File, doc_type: string) => {
    const body = new FormData();
    body.append("file", file);
    body.append("doc_type", doc_type);
    return api.post<{ id: number; doc_type: string; file_url: string; uploaded_at: string }>(
      "/center-admin/center/documents",
      body,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
  },
  deleteDocument: (id: number) => api.delete<void>(`/center-admin/center/documents/${id}`),
  workingHours: () => api.get<ItemsResponse<WorkingHour>>("/center-admin/working-hours"),
  updateWorkingHours: (items: WorkingHour[]) =>
    api.put<ItemsResponse<WorkingHour>>("/center-admin/working-hours", { items }),
  services: () => api.get<ItemsResponse<CenterAdminService>>("/center-admin/services"),
  createService: (data: CreateServiceRequest) => api.post<CenterAdminService>("/center-admin/services", data),
  updateService: (id: number, data: UpdateServiceRequest) =>
    api.patch<CenterAdminService>(`/center-admin/services/${id}`, data),
  deleteService: (id: number) => api.delete<void>(`/center-admin/services/${id}`),
  uploadServicePhoto: (id: number, file: File) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<CenterAdminService>(`/center-admin/services/${id}/photo`, body, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  deleteServicePhoto: (id: number) => api.delete<CenterAdminService>(`/center-admin/services/${id}/photo`),
  blockedSlots: () => api.get<ItemsResponse<BlockedSlot>>("/center-admin/blocked-slots"),
  createBlockedSlot: (data: CreateBlockedSlotRequest) =>
    api.post<BlockedSlot>("/center-admin/blocked-slots", data),
  deleteBlockedSlot: (id: number) => api.delete<void>(`/center-admin/blocked-slots/${id}`),
  // Legacy typed alias retained for existing Phase 1 consumers.
  reservations: (params: CenterAdminReservationParams = {}) =>
    api.get<Paginated<Reservation>>("/center-admin/reservations", { params }),
  getReservations: (params: CenterAdminReservationParams = {}) =>
    api.get<CenterAdminReservationPage>("/center-admin/reservations", { params }),
  getReservationById: (id: number) =>
    api.get<CenterAdminReservation>(`/center-admin/reservations/${id}`),
  dailyCapacities: (params: { service_id: number; date_from: string; date_to: string; page?: number; limit?: number }) =>
    api.get<DailyCapacityPage>("/center-admin/daily-capacities", { params }),
  createDailyCapacity: (data: DailyCapacityCreate) =>
    api.post<DailyCapacity>("/center-admin/daily-capacities", data),
  bulkDailyCapacities: (data: DailyCapacityBulk) =>
    api.post<DailyCapacityBulkResponse>("/center-admin/daily-capacities/bulk", data),
  updateDailyCapacity: (id: number, data: DailyCapacityPatch) =>
    api.patch<DailyCapacity>(`/center-admin/daily-capacities/${id}`, data),
  deleteDailyCapacity: (id: number) =>
    api.delete<void>(`/center-admin/daily-capacities/${id}`),
};

import { api } from "./client";
import type {
  AdminCenter,
  AdminCenterCreate,
  AdminCenterPage,
  AdminCenterParams,
  AdminCenterPatch,
  AdminPet,
  AdminPetCreate,
  AdminPetPage,
  AdminPetParams,
  AdminPetPatch,
  AdminReservationDetail,
  AdminReservationPage,
  AdminReservationParams,
  AdminService,
  AdminServiceCreate,
  AdminServicePage,
  AdminServiceParams,
  AdminServicePatch,
  AdminUserCreate,
  AdminUserPage,
  AdminUserParams,
  AdminUserPatch,
  AdminUserRecord,
  ToggleUserActiveResponse,
  UserRole,
} from "../types";
import type { Paginated } from "../types/common";
import type { CenterCard } from "../types";

export const adminApi = {
  // Existing Phase 1 review endpoints (kept intact).
  pendingCenters: (params: { page?: number; limit?: number } = {}) =>
    api.get<Paginated<CenterCard & { status: string }>>("/admin/centers/pending", { params }),
  getCenter: (id: number) => api.get<AdminCenter>(`/admin/centers/${id}`),
  approveCenter: (id: number) => api.post<{ status: "approved" }>(`/admin/centers/${id}/approve`),
  rejectCenter: (id: number, reason: string) =>
    api.post<{ status: "rejected" }>(`/admin/centers/${id}/reject`, { reason }),

  // Centers
  centers: (params: AdminCenterParams = {}) => api.get<AdminCenterPage>("/admin/centers", { params }),
  getCenterById: (id: number) => api.get<AdminCenter>(`/admin/centers/${id}`),
  createCenter: (data: AdminCenterCreate) => api.post<AdminCenter>("/admin/centers", data),
  updateCenter: (id: number, data: AdminCenterPatch) => api.patch<AdminCenter>(`/admin/centers/${id}`, data),
  suspendCenter: (id: number, reason?: string | null) =>
    api.post<{ status: string }>(`/admin/centers/${id}/suspend`, reason === undefined ? {} : { reason }),
  activateCenter: (id: number) => api.post<{ status: string }>(`/admin/centers/${id}/activate`),

  // Services
  services: (params: AdminServiceParams = {}) => api.get<AdminServicePage>("/admin/services", { params }),
  getService: (id: number) => api.get<AdminService>(`/admin/services/${id}`),
  createService: (data: AdminServiceCreate) => api.post<AdminService>("/admin/services", data),
  updateService: (id: number, data: AdminServicePatch) => api.patch<AdminService>(`/admin/services/${id}`, data),
  deleteService: (id: number) => api.delete<void>(`/admin/services/${id}`),

  // Users
  users: (params: AdminUserParams = {}) => api.get<AdminUserPage>("/admin/users", { params }),
  getUser: (id: number) => api.get<AdminUserRecord>(`/admin/users/${id}`),
  createUser: (data: AdminUserCreate) => api.post<AdminUserRecord>("/admin/users", data),
  updateUser: (id: number, data: AdminUserPatch) => api.patch<AdminUserRecord>(`/admin/users/${id}`, data),
  toggleUserActive: (id: number) => api.post<ToggleUserActiveResponse>(`/admin/users/${id}/toggle-active`),
  resetUserPassword: (id: number, new_password: string) =>
    api.post<void>(`/admin/users/${id}/reset-password`, { new_password }),

  // Pets
  pets: (params: AdminPetParams = {}) => api.get<AdminPetPage>("/admin/pets", { params }),
  getPet: (id: number) => api.get<AdminPet>(`/admin/pets/${id}`),
  createPet: (data: AdminPetCreate) => api.post<AdminPet>("/admin/pets", data),
  updatePet: (id: number, data: AdminPetPatch) => api.patch<AdminPet>(`/admin/pets/${id}`, data),
  deletePet: (id: number) => api.delete<void>(`/admin/pets/${id}`),
  activatePet: (id: number) => api.post<AdminPet>(`/admin/pets/${id}/activate`),

  // Reservations
  reservations: (params: AdminReservationParams = {}) =>
    api.get<AdminReservationPage>("/admin/reservations", { params }),
  getReservation: (id: number) => api.get<AdminReservationDetail>(`/admin/reservations/${id}`),
};

// Keep the role type available to existing consumers of this module.
export type AdminUserRole = UserRole;

import { api } from "./client";
import type {
  AdminUser,
  CenterAdminCenter,
  CenterCard,
    Paginated,
  ToggleUserActiveResponse,
  UserRole,
} from "../types";

export const adminApi = {
  pendingCenters: (params: { page?: number; limit?: number } = {}) =>
    api.get<Paginated<CenterCard & { status: string }>>("/admin/centers/pending", { params }),
  getCenter: (id: number) => api.get<CenterAdminCenter>(`/admin/centers/${id}`),
  approveCenter: (id: number) => api.post<{ status: "approved" }>(`/admin/centers/${id}/approve`),
  rejectCenter: (id: number, reason: string) =>
    api.post<{ status: "rejected" }>(`/admin/centers/${id}/reject`, { reason }),
  users: (params: { role?: UserRole; page?: number; limit?: number } = {}) =>
    api.get<Paginated<AdminUser>>("/admin/users", { params }),
  toggleUserActive: (id: number) =>
    api.patch<ToggleUserActiveResponse>(`/admin/users/${id}/toggle-active`),
};

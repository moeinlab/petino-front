import { api } from "./client";
import type { Notification, Paginated } from "../types";

export const notificationsApi = {
  list: (params: { page?: number; limit?: number } = {}) =>
    api.get<Paginated<Notification>>("/notifications", { params }),
  unreadCount: () => api.get<{ count: number }>("/notifications/unread-count"),
  read: (id: number) => api.post<void>(`/notifications/${id}/read`),
  readAll: () => api.post<void>("/notifications/read-all"),
};

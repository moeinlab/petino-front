import { api } from "./client";
import type {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  RefreshResponse,
  RegisterRequest,
  RegisterResponse,
  UpdateMeRequest,
  User,
} from "../types";

export const authApi = {
  login: (payload: LoginRequest) => api.post<AuthResponse>("/auth/login", payload),
  register: (payload: RegisterRequest) => api.post<RegisterResponse>("/auth/register", payload),
  refresh: (refresh_token: string) => api.post<RefreshResponse>("/auth/refresh", { refresh_token }),
  logout: () => api.post<void>("/auth/logout"),
  getMe: () => api.get<User>("/auth/me"),
  updateMe: (payload: UpdateMeRequest) => api.patch<User>("/auth/me", payload),
  uploadPhoto: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<User>("/auth/me/photo", form, { headers: { "Content-Type": "multipart/form-data" } });
  },
  deletePhoto: () => api.delete<User>("/auth/me/photo"),
  changePassword: (payload: ChangePasswordRequest) => api.post<void>("/auth/change-password", payload),
};

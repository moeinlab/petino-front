import axios from "axios";
import type { RefreshResponse } from "../types";

export const ACCESS_TOKEN_KEY = "petino_access_token";
export const REFRESH_TOKEN_KEY = "petino_refresh_token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<string | null> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as (typeof error.config & { _retry?: boolean }) | undefined;
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      (!String(original.url).includes("/auth/") || String(original.url).endsWith("/auth/me"))
    ) {
      original._retry = true;
      if (!refreshing) {
        refreshing = (async () => {
          const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
          if (!refreshToken) return null;
          try {
            const { data } = await axios.post<RefreshResponse>(
              `${api.defaults.baseURL}/auth/refresh`,
              { refresh_token: refreshToken },
            );
            localStorage.setItem(ACCESS_TOKEN_KEY, data.access_token);
            return data.access_token;
          } catch {
            localStorage.removeItem(ACCESS_TOKEN_KEY);
            localStorage.removeItem(REFRESH_TOKEN_KEY);
            window.location.assign("/login");
            return null;
          } finally {
            refreshing = null;
          }
        })();
      }
      const token = await refreshing;
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  },
);

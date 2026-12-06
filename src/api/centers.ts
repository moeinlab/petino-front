import { api } from "./client";
import type {
  AvailabilityResponse,
  CenterCard,
  CenterDetail,
  CenterListParams,
  ItemsResponse,
  Paginated,
  PublicService,
} from "../types";

export const centersApi = {
  list: (params: CenterListParams = {}) => api.get<Paginated<CenterCard>>("/centers", { params }),
  cities: () => api.get<{ cities: string[] }>("/centers/cities"),
  get: (id: number) => api.get<CenterDetail>(`/centers/${id}`),
  services: (id: number) => api.get<ItemsResponse<PublicService>>(`/centers/${id}/services`),
  availability: (id: number, serviceId: number, params: { date?: string; start_date?: string; end_date?: string } = {}) =>
    api.get<AvailabilityResponse>(`/centers/${id}/availability`, {
      params: { service_id: serviceId, ...params },
    }),
};

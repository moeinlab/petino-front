import { api } from "./client";
import type { ItemsResponse, Pet, PetRequest, UpdatePetRequest } from "../types";

export const petsApi = {
  list: () => api.get<ItemsResponse<Pet>>("/pets"),
  get: (id: number) => api.get<Pet>(`/pets/${id}`),
  create: (data: PetRequest) => api.post<Pet>("/pets", data),
  update: (id: number, data: UpdatePetRequest) => api.patch<Pet>(`/pets/${id}`, data),
  remove: (id: number) => api.delete<void>(`/pets/${id}`),
  uploadPhoto: (id: number, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<Pet>(`/pets/${id}/photo`, form, { headers: { "Content-Type": "multipart/form-data" } });
  },
  deletePhoto: (id: number) => api.delete<Pet>(`/pets/${id}/photo`),
};

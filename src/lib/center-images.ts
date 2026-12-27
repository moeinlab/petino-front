import type { CenterType } from "../types";

/**
 * Uses the center's own uploaded photo whenever one exists.
 * Category photos are only visual fallbacks for centers without a photo yet.
 */
const fallbackPhotos: Record<CenterType, string[]> = {
  vet: [
    "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1587559070757-f72a388edbba?auto=format&fit=crop&w=1200&q=85",
  ],
  grooming: [
    "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1516733968668-dbdce39c4651?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=1200&q=85",
  ],
  boarding: [
    "https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1551717743-49959800b1f6?auto=format&fit=crop&w=1200&q=85",
  ],
  daycare: [
    "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=85",
  ],
};


export function getMediaUrl(photoUrl?: string | null) {
  if (!photoUrl) return "";
  if (/^https?:\/\//i.test(photoUrl)) return photoUrl;
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";
  const backendOrigin = apiUrl.replace(/\/api\/v1\/?$/, "");
  return photoUrl.startsWith("/") ? `${backendOrigin}${photoUrl}` : `${backendOrigin}/${photoUrl}`;
}

export function getCenterPhoto(type: CenterType, id: number, photoUrl?: string | null) {
  if (photoUrl?.trim()) return getMediaUrl(photoUrl);
  const photos = fallbackPhotos[type];
  return photos[Math.abs(id) % photos.length];
}

export function getCenterFallbackPhoto(type: CenterType, id: number) {
  const photos = fallbackPhotos[type];
  return photos[Math.abs(id) % photos.length];
}

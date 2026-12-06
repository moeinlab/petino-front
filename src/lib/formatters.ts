export function toPersianDigits(value: string | number) { return String(value).replace(/[0-9]/g, d => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]); }
export function formatPrice(n: number) { return `${new Intl.NumberFormat("fa-IR").format(n)} تومان`; }
export function formatDate(date: string | Date) { return new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(date)); }
export function formatDateTime(date: string | Date) { return `${formatDate(date)} - ${new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit" }).format(new Date(date))}`; }
export function formatTime(date: string | Date) { return new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit" }).format(new Date(date)); }
export function centerTypeLabel(type: string) {
  const labels: Record<string, string> = { vet: "دامپزشکی", grooming: "آرایش و پیرایش", boarding: "اقامت", daycare: "نگهداری روزانه" };
  return labels[type] ?? "مرکز خدماتی";
}
export function centerTypeIcon(type: string) {
  const icons: Record<string, string> = { vet: "🩺", grooming: "✂️", boarding: "🏠", daycare: "🐾" };
  return icons[type] ?? "🐾";
}

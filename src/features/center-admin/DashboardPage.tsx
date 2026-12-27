import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import { Badge, Button, Card, EmptyState, SectionTitle } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";
import type { ReservationStatus } from "../../types";

const statusLabels: Record<ReservationStatus, string> = {
  pending_payment: "در انتظار پرداخت",
  confirmed: "قطعی",
  completed: "انجام‌شده",
  cancelled: "لغوشده",
  expired: "منقضی",
  refund_needed: "نیازمند بازپرداخت",
};

const statusTones: Record<ReservationStatus, "green" | "yellow" | "red" | "gray" | "orange"> = {
  pending_payment: "yellow",
  confirmed: "green",
  completed: "gray",
  cancelled: "red",
  expired: "gray",
  refund_needed: "orange",
};

const centerStatusLabels: Record<string, string> = {
  draft: "پیش‌نویس",
  pending_review: "در انتظار بررسی",
  approved: "تأییدشده",
  rejected: "نیازمند اصلاح",
};

const centerStatusTones: Record<string, "green" | "yellow" | "red" | "gray"> = {
  draft: "gray",
  pending_review: "yellow",
  approved: "green",
  rejected: "red",
};

function serviceName(service: Record<string, unknown>) {
  return typeof service.name === "string" ? service.name : "خدمت";
}

export default function CenterDashboardPage() {
  const center = useQuery({
    queryKey: ["center-admin-center"],
    queryFn: async () => (await centerAdminApi.center()).data,
  });
  const recent = useQuery({
    queryKey: ["center-dashboard-recent-reservations"],
    queryFn: async () => (await centerAdminApi.getReservations({ page: 1, limit: 5 })).data,
  });
  const pending = useQuery({
    queryKey: ["center-dashboard-pending-reservations"],
    queryFn: async () => (await centerAdminApi.getReservations({ status: "pending_payment", page: 1, limit: 1 })).data,
  });
  const confirmed = useQuery({
    queryKey: ["center-dashboard-confirmed-reservations"],
    queryFn: async () => (await centerAdminApi.getReservations({ status: "confirmed", page: 1, limit: 1 })).data,
  });
  const services = useQuery({
    queryKey: ["center-dashboard-services"],
    queryFn: async () => (await centerAdminApi.services()).data,
  });

  const reservations = recent.data?.items ?? [];
  const activeServices = services.data?.items.filter((item) => item.is_active).length ?? 0;
  const totalReservations = recent.data?.total ?? 0;
  const isStatsLoading = recent.isLoading || pending.isLoading || confirmed.isLoading || services.isLoading;
  const statsError = recent.isError || pending.isError || confirmed.isError || services.isError;

  const stats = [
    { label: "کل رزروها", value: recent.data?.total ?? 0, icon: "▣", detail: "تمام رزروهای ثبت‌شده" },
    { label: "در انتظار پرداخت", value: pending.data?.total ?? 0, icon: "◷", detail: "رزروهای نیازمند پیگیری" },
    { label: "رزروهای قطعی", value: confirmed.data?.total ?? 0, icon: "✓", detail: "رزروهای تأییدشده" },
    { label: "خدمات فعال", value: activeServices, icon: "✚", detail: "خدمات قابل ارائه" },
  ];

  return (
    <>
      <SectionTitle
        title="داشبورد مرکز"
        description="نمای کلی فعالیت‌ها و رزروهای مرکزت را از اینجا دنبال کن."
        action={
          <Link to="/dashboard/reservations">
            <Button>مشاهده رزروها</Button>
          </Link>
        }
      />

      <Card className="mb-5 overflow-hidden">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-slate-500">خوش آمدی</p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              {center.isLoading ? "در حال دریافت اطلاعات مرکز…" : center.data?.name || "مرکز شما"}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {center.data?.city || "شهر ثبت نشده"}
              {center.data?.address_text ? ` · ${center.data.address_text}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {center.data?.status && (
              <Badge tone={centerStatusTones[center.data.status] || "gray"}>
                {centerStatusLabels[center.data.status] || center.data.status}
              </Badge>
            )}
            <Link to="/dashboard/center">
              <Button variant="secondary" size="sm">ویرایش اطلاعات مرکز</Button>
            </Link>
          </div>
        </div>
        {center.data?.status === "rejected" && center.data.rejection_reason && (
          <div className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            دلیل نیاز به اصلاح: {center.data.rejection_reason}
          </div>
        )}
        {center.isError && (
          <p className="mt-3 text-sm text-rose-600">اطلاعات مرکز دریافت نشد. صفحه را دوباره بارگذاری کن.</p>
        )}
      </Card>

      <div className="mb-5 flex flex-wrap gap-2">
        <Link to="/dashboard/services"><Button variant="secondary" size="sm">مدیریت خدمات</Button></Link>
        <Link to="/dashboard/hours"><Button variant="secondary" size="sm">تنظیم ساعات کاری</Button></Link>
        <Link to="/dashboard/notifications"><Button variant="secondary" size="sm">مشاهده اعلان‌ها</Button></Link>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-bold text-slate-900">خلاصه عملکرد</h2>
        <span className="text-xs text-slate-400">بر اساس اطلاعات ثبت‌شده</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => (
          <Card key={item.label} className="transition duration-200 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">{item.label}</p>
                <p className="mt-3 text-3xl font-black tabular-nums text-slate-900">
                  {isStatsLoading ? "…" : item.value.toLocaleString("fa-IR")}
                </p>
                <p className="mt-1 text-xs text-slate-400">{item.detail}</p>
              </div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl ${index === 1 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                {item.icon}
              </span>
            </div>
          </Card>
        ))}
      </div>
      {statsError && (
        <p className="mt-3 text-sm text-rose-600">بخشی از آمار داشبورد دریافت نشد؛ اتصال سرور را بررسی کن.</p>
      )}

      <div className="mb-3 mt-8 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-slate-900">آخرین رزروها</h2>
          <p className="mt-1 text-xs text-slate-500">پنج رزرو اخیر مرکز</p>
        </div>
        <Link to="/dashboard/reservations" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
          همه رزروها ←
        </Link>
      </div>

      {recent.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <Card key={item}>
              <div className="animate-pulse space-y-3">
                <div className="h-4 w-1/3 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
              </div>
            </Card>
          ))}
        </div>
      ) : recent.isError ? (
        <EmptyState title="دریافت رزروهای اخیر ممکن نشد" description="می‌توانی فهرست کامل رزروها را جداگانه بررسی کنی." />
      ) : reservations.length === 0 ? (
        <EmptyState title="هنوز رزروی ثبت نشده" description="با ثبت خدمات و فعال بودن مرکز، رزروهای مشتریان در این بخش نمایش داده می‌شوند." />
      ) : (
        <div className="space-y-3">
          {reservations.map((reservation) => {
            const status = reservation.status as ReservationStatus;
            return (
              <Card key={reservation.id}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">رزرو #{reservation.id}</span>
                      <Badge tone={statusTones[status] || "gray"}>{statusLabels[status] || status}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {reservation.pet.name} <span className="mx-1 text-slate-300">·</span> {serviceName(reservation.service)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {reservation.start_date && reservation.end_date
                        ? `${formatDate(reservation.start_date)} تا ${formatDate(reservation.end_date)}`
                        : reservation.slot_start
                          ? formatDateTime(reservation.slot_start)
                          : "زمان ثبت نشده"}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                    <span className="text-sm font-bold text-emerald-700">{formatPrice(reservation.total_price)}</span>
                    <span className="text-xs text-slate-400">
                      {reservation.payment_type === "full" ? "پرداخت کامل" : "پیش‌پرداخت"}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <p className="mt-4 text-xs text-slate-400">
        {totalReservations > 0 ? `در مجموع ${totalReservations.toLocaleString("fa-IR")} رزرو برای مرکز ثبت شده است.` : ""}
      </p>
    </>
  );
}

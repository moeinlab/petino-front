import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import type { ReservationStatus } from "../../types";
import { Card, SectionTitle, EmptyState, Pagination, Button, Badge } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";
import { JalaliDatePicker } from "../../components/ui/JalaliDatePicker";

const PAGE_LIMIT = 12;

const statuses: { value: ReservationStatus | ""; label: string }[] = [
  { value: "", label: "همه" },
  { value: "pending_payment", label: "در انتظار پرداخت" },
  { value: "confirmed", label: "تأییدشده" },
  { value: "completed", label: "تکمیل‌شده" },
  { value: "cancelled", label: "لغوشده" },
  { value: "expired", label: "منقضی‌شده" },
  { value: "refund_needed", label: "نیازمند بازپرداخت" },
];

const statusLabel: Record<string, string> = Object.fromEntries(statuses.map((item) => [item.value, item.label]));
const statusTone: Record<string, "green" | "yellow" | "red" | "gray" | "orange"> = {
  pending_payment: "yellow",
  confirmed: "green",
  completed: "gray",
  cancelled: "red",
  expired: "gray",
  refund_needed: "orange",
};

function serviceName(service: Record<string, unknown>) {
  return typeof service.name === "string" ? service.name : "خدمت";
}

export default function CenterReservationsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ReservationStatus | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const query = useQuery({
    queryKey: ["center-reservations", page, status, from, to],
    queryFn: async () =>
      (
        await centerAdminApi.getReservations({
          page,
          limit: PAGE_LIMIT,
          ...(status ? { status } : {}),
          ...(from ? { date_from: from } : {}),
          ...(to ? { date_to: to } : {}),
        })
      ).data,
  });

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / (query.data?.limit ?? PAGE_LIMIT)));
  const invalidRange = !!from && !!to && from > to;
  const hasFilters = !!status || !!from || !!to;

  const selectStatus = (value: ReservationStatus | "") => {
    setStatus(value);
    setPage(1);
  };

  const clearFilters = () => {
    setStatus("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  return (
    <>
      <SectionTitle
        title="مدیریت رزروها"
        description="رزروهای مشتریان مرکز را بررسی و بر اساس وضعیت یا تاریخ مرتب کن."
      />

      <Card className="mb-5 overflow-hidden">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-slate-900">وضعیت رزروها</h2>
            <p className="mt-1 text-xs text-slate-500">برای مشاهده رزروهای یک وضعیت، آن را انتخاب کن.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {query.isLoading ? "در حال دریافت…" : `${total.toLocaleString("fa-IR")} رزرو`}
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر وضعیت رزروها">
          {statuses.map((item) => {
            const active = status === item.value;
            return (
              <button
                key={item.value || "all"}
                type="button"
                onClick={() => selectStatus(item.value)}
                aria-pressed={active}
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                  active
                    ? "border-emerald-700 bg-emerald-700 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-800">محدود کردن بازه زمانی</h3>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="text-xs font-semibold text-emerald-700 hover:text-emerald-900">
                پاک کردن همه فیلترها
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <JalaliDatePicker
              label="از تاریخ"
              value={from}
              onChange={(value) => {
                setFrom(value);
                setPage(1);
              }}
            />
            <JalaliDatePicker
              label="تا تاریخ"
              value={to}
              min={from || undefined}
              onChange={(value) => {
                setTo(value);
                setPage(1);
              }}
            />
          </div>
          {invalidRange && <p className="mt-3 text-xs text-rose-600">تاریخ شروع نباید بعد از تاریخ پایان باشد.</p>}
        </div>
      </Card>

      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-bold text-slate-900">فهرست رزروها</h2>
          <p className="mt-1 text-xs text-slate-500">
            {status ? `فیلتر وضعیت: ${statusLabel[status]}` : "نمایش همه وضعیت‌ها"}
            {from || to ? ` · ${from ? formatDate(from) : "ابتدای بازه"} تا ${to ? formatDate(to) : "امروز"}` : ""}
          </p>
        </div>
        {query.data && !query.isLoading && (
          <span className="text-xs text-slate-400">
            {items.length.toLocaleString("fa-IR")} مورد در این صفحه
          </span>
        )}
      </div>

      {invalidRange ? (
        <EmptyState title="بازه زمانی نامعتبر است" description="تاریخ شروع را قبل از تاریخ پایان انتخاب کن." />
      ) : query.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <Card key={item}>
              <div className="animate-pulse space-y-3">
                <div className="h-4 w-1/4 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
                <div className="h-3 w-1/3 rounded bg-slate-100" />
              </div>
            </Card>
          ))}
        </div>
      ) : query.isError ? (
        <EmptyState title="دریافت رزروها ممکن نشد" description="اتصال سرور را بررسی کن و دوباره تلاش کن." />
      ) : !items.length ? (
        <EmptyState
          title="رزروی با این فیلترها پیدا نشد"
          description="وضعیت یا بازه زمانی را تغییر بده یا فیلترها را پاک کن."
        />
      ) : (
        <div className="space-y-3">
          {items.map((reservation) => {
            const tone = statusTone[reservation.status] || "gray";
            const period =
              reservation.start_date && reservation.end_date
                ? `${formatDate(reservation.start_date)} تا ${formatDate(reservation.end_date)}`
                : reservation.slot_start && reservation.slot_end
                  ? `${formatDateTime(reservation.slot_start)} تا ${formatDateTime(reservation.slot_end)}`
                  : "زمان ثبت نشده";

            return (
              <Card key={reservation.id} className="transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">شناسه رزرو</span>
                        <span className="font-extrabold tabular-nums text-slate-900">#{reservation.id}</span>
                        <Badge tone={tone}>{statusLabel[reservation.status] || reservation.status}</Badge>
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-slate-900">{reservation.pet.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{serviceName(reservation.service)}</p>
                    </div>
                    <div className="rounded-xl bg-emerald-50 px-4 py-3 text-left">
                      <p className="text-[11px] text-emerald-800/70">مبلغ کل رزرو</p>
                      <p className="mt-1 font-extrabold text-emerald-800">{formatPrice(reservation.total_price)}</p>
                    </div>
                  </div>

                  <div className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-400">صاحب حیوان</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">{reservation.owner.full_name}</p>
                      {reservation.owner.phone ? (
                        <a href={`tel:${reservation.owner.phone}`} dir="ltr" className="mt-1 inline-block text-xs text-emerald-700 hover:underline">
                          {reservation.owner.phone}
                        </a>
                      ) : (
                        <p className="mt-1 text-xs text-slate-400">شماره تماس ثبت نشده</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">زمان رزرو</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">{period}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">روش پرداخت</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {reservation.payment_type === "full" ? "پرداخت کامل" : "پیش‌پرداخت"}
                      </p>
                      {reservation.paid_amount !== null && (
                        <p className="mt-1 text-xs text-slate-500">پرداخت‌شده: {formatPrice(reservation.paid_amount)}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">تاریخ ثبت</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">{formatDate(reservation.created_at)}</p>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {!query.isLoading && !query.isError && !invalidRange && pages > 1 && (
        <div className="mt-8">
          <Pagination page={page} pages={pages} onChange={setPage} />
        </div>
      )}
    </>
  );
}

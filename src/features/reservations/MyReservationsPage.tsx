import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { reservationsApi } from "../../api/reservations";
import { Badge, Button, Card, EmptyState, SectionTitle, Pagination } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";
import type { ReservationStatus } from "../../types";
import { useToast } from "../../hooks/useToast";

const PAGE_LIMIT = 12;

const labels: Record<ReservationStatus, string> = {
  pending_payment: "در انتظار پرداخت",
  confirmed: "قطعی",
  completed: "انجام‌شده",
  cancelled: "لغوشده",
  expired: "منقضی",
  refund_needed: "نیازمند بازپرداخت",
};

const tones: Record<ReservationStatus, "green" | "yellow" | "red" | "gray" | "orange"> = {
  pending_payment: "yellow",
  confirmed: "green",
  completed: "gray",
  cancelled: "red",
  expired: "gray",
  refund_needed: "orange",
};

const statusFilters: { value: ReservationStatus | "all"; label: string }[] = [
  { value: "all", label: "همه رزروها" },
  { value: "pending_payment", label: "در انتظار پرداخت" },
  { value: "confirmed", label: "قطعی" },
  { value: "completed", label: "انجام‌شده" },
  { value: "cancelled", label: "لغوشده" },
  { value: "expired", label: "منقضی" },
  { value: "refund_needed", label: "نیازمند بازپرداخت" },
];

export default function MyReservationsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ReservationStatus | "all">("all");
  const queryClient = useQueryClient();
  const toast = useToast();

  const query = useQuery({
    queryKey: ["reservations", status, page],
    queryFn: async () =>
      (
        await reservationsApi.list({
          ...(status === "all" ? {} : { status }),
          page,
          limit: PAGE_LIMIT,
        })
      ).data,
  });

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / (query.data?.limit ?? PAGE_LIMIT)));

  const changeStatus = (nextStatus: ReservationStatus | "all") => {
    setStatus(nextStatus);
    setPage(1);
  };

  const cancel = async (id: number) => {
    if (!confirm("رزرو لغو شود؟")) return;

    try {
      await reservationsApi.cancel(id);
      await queryClient.invalidateQueries({ queryKey: ["reservations"] });
      toast.show("درخواست لغو ثبت شد.", "success");
    } catch {
      toast.show("فقط رزروهای پرداخت‌نشده قابل لغو هستند.", "error");
    }
  };

  return (
    <>
      <SectionTitle
        title="رزروهای من"
        description="همه نوبت‌ها و سفارش‌های ثبت‌شده‌ات را از این قسمت پیگیری کن."
        action={
          <Link to="/centers">
            <Button variant="secondary">رزرو جدید</Button>
          </Link>
        }
      />

      <Card>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-slate-900">فیلتر وضعیت رزرو</h2>
              <p className="mt-1 text-xs text-slate-500">برای دیدن رزروهای هر گروه، وضعیت موردنظرت را انتخاب کن.</p>
            </div>
            <span className="text-sm text-slate-500">
              {query.isLoading ? "در حال دریافت..." : `${total.toLocaleString("fa-IR")} رزرو`}
            </span>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر وضعیت رزرو">
            {statusFilters.map((filter) => {
              const active = status === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => changeStatus(filter.value)}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                    active
                      ? "border-emerald-700 bg-emerald-700 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {query.isLoading ? (
        <div className="mt-5 grid gap-4">
          {[1, 2, 3].map((item) => (
            <Card key={item}>
              <div className="animate-pulse space-y-3">
                <div className="h-4 w-1/3 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
                <div className="h-3 w-1/4 rounded bg-slate-100" />
              </div>
            </Card>
          ))}
        </div>
      ) : query.isError ? (
        <div className="mt-5">
          <EmptyState title="دریافت رزروها ممکن نشد" description="اتصال سرور را بررسی کن و دوباره تلاش کن." />
        </div>
      ) : !items.length ? (
        <div className="mt-5">
          <EmptyState
            title={status === "all" ? "هنوز رزروی نداری" : `رزروی با وضعیت «${labels[status]}» پیدا نشد`}
            description={
              status === "all"
                ? "از بین مراکز خدماتی، نوبت مناسب را انتخاب کن."
                : "می‌توانی وضعیت دیگری را انتخاب کنی یا همه رزروها را ببینی."
            }
          />
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {items.map((reservation) => (
            <Card key={reservation.id}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900">{reservation.center.name}</h3>
                    <Badge tone={tones[reservation.status]}>{labels[reservation.status]}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {reservation.service.name} <span className="mx-1">·</span> {reservation.pet.name}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                    <span>
                      <span className="text-slate-400">زمان: </span>
                      {reservation.start_date && reservation.end_date
                        ? `${formatDate(reservation.start_date)} تا ${formatDate(reservation.end_date)}`
                        : reservation.slot_start
                          ? formatDateTime(reservation.slot_start)
                          : "—"}
                    </span>
                    <span>
                      <span className="text-slate-400">روش پرداخت: </span>
                      {reservation.payment_type === "full" ? "پرداخت کامل" : "پیش‌پرداخت"}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                  <span className="text-xs text-slate-500">مبلغ کل</span>
                  <p className="text-lg font-extrabold text-emerald-700">{formatPrice(reservation.total_price)}</p>
                </div>
              </div>

              {reservation.status === "pending_payment" && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Link to={`/reservations/${reservation.id}/pay`}>
                    <Button size="sm">ادامه پرداخت</Button>
                  </Link>
                  <Button size="sm" variant="danger" onClick={() => cancel(reservation.id)}>
                    لغو رزرو
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {!query.isLoading && !query.isError && pages > 1 && (
        <div className="mt-8">
          <Pagination page={page} pages={pages} onChange={setPage} />
        </div>
      )}
    </>
  );
}

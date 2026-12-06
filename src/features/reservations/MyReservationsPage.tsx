import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { reservationsApi } from "../../api/reservations";
import { Badge, Button, Card, EmptyState, SectionTitle, Pagination } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";
import type { ReservationStatus } from "../../types";
import { useToast } from "../../hooks/useToast";

const PAGE_LIMIT = 12;
const labels: Record<ReservationStatus, string> = { pending_payment: "در انتظار پرداخت", confirmed: "قطعی", completed: "انجام‌شده", cancelled: "لغوشده", expired: "منقضی", refund_needed: "در حال بازگشت وجه" };
const tones: Record<ReservationStatus, "green" | "yellow" | "red" | "gray" | "orange"> = { pending_payment: "yellow", confirmed: "green", completed: "gray", cancelled: "red", expired: "gray", refund_needed: "orange" };

export default function MyReservationsPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const toast = useToast();
  const query = useQuery({ queryKey: ["reservations", page], queryFn: async () => (await reservationsApi.list({ page, limit: PAGE_LIMIT })).data });
  const items = query.data?.items ?? [];
  const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.limit ?? PAGE_LIMIT)));
  const cancel = async (id: number) => {
    if (!confirm("رزرو لغو شود؟")) return;
    try {
      await reservationsApi.cancel(id);
      await queryClient.invalidateQueries({ queryKey: ["reservations"] });
      toast.show("درخواست لغو ثبت شد.", "success");
    } catch {
      toast.show("لغو رزرو ممکن نیست یا مهلت آن گذشته است.", "error");
    }
  };
  return <><SectionTitle title="رزروهای من" description="وضعیت نوبت‌های ثبت‌شده رو پیگیری کن." action={<Link to="/centers"><Button variant="secondary">رزرو جدید</Button></Link>} />
    {query.isLoading ? <p>در حال بارگذاری...</p> : query.isError ? <EmptyState title="دریافت رزروها ممکن نشد" description="اتصال سرور را بررسی کن." />
      : !items.length ? <EmptyState title="هنوز رزروی نداری" description="از بین مراکز خدماتی، نوبت مناسب رو انتخاب کن." />
        : <div className="space-y-4">{items.map((reservation) => <Card key={reservation.id}>
          <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="font-bold">{reservation.center.name}</div><p className="mt-1 text-sm text-slate-500">{reservation.service.name} · {reservation.pet.name}</p><p className="mt-3 text-sm">{reservation.start_date && reservation.end_date ? `${formatDate(reservation.start_date)} تا ${formatDate(reservation.end_date)}` : reservation.slot_start ? formatDateTime(reservation.slot_start) : "—"}</p><p className="mt-1 text-xs text-slate-500">{reservation.payment_type === "full" ? "پرداخت کامل" : "پیش‌پرداخت"}</p></div>
            <div className="text-left"><Badge tone={tones[reservation.status]}>{labels[reservation.status]}</Badge><p className="mt-3 font-bold text-emerald-700">{formatPrice(reservation.total_price)}</p></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">{reservation.status === "pending_payment" && <Link to={`/reservations/${reservation.id}/pay`}><Button size="sm">پرداخت</Button></Link>}{(reservation.status === "pending_payment" || reservation.status === "confirmed") && <Button size="sm" variant="danger" onClick={() => cancel(reservation.id)}>لغو رزرو</Button>}</div>
        </Card>)}</div>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-8"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
  </>;
}

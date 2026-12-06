import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import type { ReservationStatus } from "../../types";
import { Card, SectionTitle, EmptyState, Pagination, Select, Input, Button, Badge } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";
import { JalaliDatePicker } from "../../components/ui/JalaliDatePicker";

const PAGE_LIMIT = 12;
const statuses: { value: string; label: string }[] = [
  { value: "", label: "همه وضعیت‌ها" }, { value: "pending_payment", label: "در انتظار پرداخت" },
  { value: "confirmed", label: "تأییدشده" }, { value: "completed", label: "تکمیل‌شده" },
  { value: "cancelled", label: "لغوشده" }, { value: "expired", label: "منقضی‌شده" },
  { value: "refund_needed", label: "نیازمند بازپرداخت" },
];
const statusLabel: Record<string, string> = Object.fromEntries(statuses.map((item) => [item.value, item.label]));
function serviceName(service: Record<string, unknown>) {
  return typeof service.name === "string" ? service.name : "خدمت";
}

export default function CenterReservationsPage() {
  const [page, setPage] = useState(1); const [status, setStatus] = useState("");
  const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const query = useQuery({
    queryKey: ["center-reservations", page, status, from, to],
    queryFn: async () => (await centerAdminApi.getReservations({
      page, limit: PAGE_LIMIT,
      ...(status ? { status: status as ReservationStatus } : {}),
      ...(from ? { date_from: from } : {}), ...(to ? { date_to: to } : {}),
    })).data,
  });
  const items = query.data?.items ?? [];
  const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.limit ?? PAGE_LIMIT)));
  const clear = () => { setStatus(""); setFrom(""); setTo(""); setPage(1); };
  const invalidRange = !!from && !!to && from > to;
  return <>
    <SectionTitle title="رزروهای مرکز" description="رزروهای مشتریان را بر اساس وضعیت و بازه زمانی فیلتر کن." />
    <Card className="mb-5"><div className="grid gap-3 sm:grid-cols-4">
      <Select label="وضعیت" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select>
      <JalaliDatePicker label="از تاریخ" value={from} onChange={(value) => { setFrom(value); setPage(1); }} />
      <JalaliDatePicker label="تا تاریخ" value={to} min={from || undefined} onChange={(value) => { setTo(value); setPage(1); }} />
      <div className="flex items-end"><Button variant="secondary" onClick={clear}>پاک‌کردن فیلترها</Button></div>
    </div>{invalidRange && <p className="mt-3 text-xs text-rose-600">تاریخ شروع نباید بعد از تاریخ پایان باشد.</p>}</Card>
    {invalidRange ? <EmptyState title="بازه زمانی نامعتبر است" description="تاریخ شروع را قبل از تاریخ پایان انتخاب کن." /> :
      query.isLoading ? <p>در حال بارگذاری…</p> :
      query.isError ? <EmptyState title="دریافت رزروها ممکن نشد" description="اتصال سرور را بررسی کن." /> :
      !items.length ? <EmptyState title="رزروی با این فیلترها پیدا نشد" description="فیلترها را تغییر بده یا پاک کن." /> :
      <>
        <p className="mb-3 text-xs text-slate-500">{query.data?.total ?? 0} رزرو</p>
        <div className="space-y-3">{items.map((reservation) => <Card key={reservation.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><b>رزرو #{reservation.id}</b><span className="text-slate-500">·</span><b>{reservation.pet.name}</b></div>
              <p className="mt-1 text-sm text-slate-500">{serviceName(reservation.service)}</p>
              <p className="mt-2 text-sm text-slate-700">صاحب حیوان: <b>{reservation.owner.full_name}</b></p>
              {reservation.owner.phone && <a className="mt-1 inline-block text-sm text-emerald-700 hover:underline" href={`tel:${reservation.owner.phone}`} dir="ltr">{reservation.owner.phone}</a>}
              <p className="mt-2 text-xs text-slate-500">{reservation.payment_type === "full" ? "پرداخت کامل" : "پیش‌پرداخت"}</p>
              <p className="mt-2 text-xs text-slate-500">{reservation.start_date && reservation.end_date ? `${formatDate(reservation.start_date)} تا ${formatDate(reservation.end_date)}` : reservation.slot_start && reservation.slot_end ? `${formatDateTime(reservation.slot_start)} تا ${formatDateTime(reservation.slot_end)}` : "—"}</p>
            </div>
            <div className="text-left"><Badge tone={reservation.status === "confirmed" || reservation.status === "completed" ? "green" : reservation.status === "cancelled" || reservation.status === "expired" ? "red" : "yellow"}>{statusLabel[reservation.status] || reservation.status}</Badge><p className="mt-2 text-sm font-bold text-emerald-700">{formatPrice(reservation.total_price)}</p></div>
          </div>
        </Card>)}</div>
      </>}
    {!query.isLoading && !query.isError && !invalidRange && pages > 1 && <div className="mt-8"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
  </>;
}

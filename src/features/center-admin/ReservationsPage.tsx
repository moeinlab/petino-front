import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import type { ReservationStatus } from "../../types";
import { Card, SectionTitle, EmptyState, Pagination, Select, Input, Button, Badge } from "../../components/ui";
import { formatDateTime, formatPrice } from "../../lib/formatters";
const PAGE_LIMIT = 12;
const statuses: { value: string; label: string }[] = [{ value: "", label: "همه وضعیت‌ها" }, { value: "pending_payment", label: "در انتظار پرداخت" }, { value: "confirmed", label: "تأییدشده" }, { value: "completed", label: "تکمیل‌شده" }, { value: "cancelled", label: "لغوشده" }, { value: "expired", label: "منقضی‌شده" }, { value: "refund_needed", label: "نیازمند بازپرداخت" }];
const statusLabel: Record<string, string> = Object.fromEntries(statuses.map(s => [s.value, s.label]));
export default function CenterReservationsPage() {
  const [page, setPage] = useState(1); const [status, setStatus] = useState(""); const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const query = useQuery({ queryKey: ["center-reservations", page, status, from, to], queryFn: async () => (await centerAdminApi.reservations({ page, limit: PAGE_LIMIT, ...(status ? { status: status as ReservationStatus } : {}), ...(from ? { date_from: from } : {}), ...(to ? { date_to: to } : {}) })).data });
  const items = query.data?.items ?? []; const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.limit ?? PAGE_LIMIT)));
  const clear = () => { setStatus(""); setFrom(""); setTo(""); setPage(1); };
  const invalidRange = !!from && !!to && from > to;
  return <><SectionTitle title="رزروهای مرکز" description="رزروهای مشتریان را بر اساس وضعیت و بازه زمانی فیلتر کن." />
    <Card className="mb-5"><div className="grid gap-3 sm:grid-cols-4"><Select label="وضعیت" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>{statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</Select><Input label="از تاریخ" type="date" value={from} onChange={e => { setFrom(e.target.value); setPage(1); }} /><Input label="تا تاریخ" type="date" value={to} onChange={e => { setTo(e.target.value); setPage(1); }} /><div className="flex items-end"><Button variant="secondary" onClick={clear}>پاک‌کردن فیلترها</Button></div></div>{invalidRange && <p className="mt-3 text-xs text-rose-600">تاریخ شروع نباید بعد از تاریخ پایان باشد.</p>}</Card>
    {invalidRange ? <EmptyState title="بازه زمانی نامعتبر است" description="تاریخ شروع را قبل از تاریخ پایان انتخاب کن." /> : query.isLoading ? <p>در حال بارگذاری…</p> : query.isError ? <EmptyState title="دریافت رزروها ممکن نشد" description="اتصال سرور را بررسی کن." /> : !items.length ? <EmptyState title="رزروی با این فیلترها پیدا نشد" description="فیلترها را تغییر بده یا پاک کن." /> : <><p className="mb-3 text-xs text-slate-500">{query.data?.total ?? 0} رزرو</p><div className="space-y-3">{items.map(r => <Card key={r.id}><div className="flex flex-wrap items-start justify-between gap-3"><div><b>رزرو #{r.id} · {r.pet.name}</b><p className="mt-1 text-sm text-slate-500">{r.service.name} · {r.center.name}</p><p className="mt-2 text-xs text-slate-500">{formatDateTime(r.slot_start)} تا {formatDateTime(r.slot_end)}</p></div><div className="text-left"><Badge tone={r.status === "confirmed" || r.status === "completed" ? "green" : r.status === "cancelled" || r.status === "expired" ? "red" : "yellow"}>{statusLabel[r.status] || r.status}</Badge><p className="mt-2 text-sm font-bold text-emerald-700">{formatPrice(r.total_price)}</p></div></div></Card>)}</div></>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-8"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
  </>;
}

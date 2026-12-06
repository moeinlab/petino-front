import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import { Badge, Button, Card, EmptyState, Input, Pagination, SectionTitle, Select } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";
import { JalaliDatePicker } from "../../components/ui/JalaliDatePicker";

const LIMIT = 12;
const statusOptions = [
  { value: "pending_payment", label: "در انتظار پرداخت" },
  { value: "confirmed", label: "تأییدشده" },
  { value: "completed", label: "تکمیل‌شده" },
  { value: "cancelled", label: "لغوشده" },
  { value: "expired", label: "منقضی‌شده" },
  { value: "refund_needed", label: "نیازمند بازپرداخت" },
];
const statusNames: Record<string, string> = Object.fromEntries(statusOptions.map((item) => [item.value, item.label]));
const statusTone = (status: string): "green" | "red" | "yellow" | "gray" =>
  status === "confirmed" || status === "completed" ? "green" :
  status === "cancelled" || status === "expired" ? "red" :
  status === "pending_payment" || status === "refund_needed" ? "yellow" : "gray";

function objectValue(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function textValue(value: unknown, fallback = "—"): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : fallback;
}

export default function AdminReservationsListPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [centerId, setCenterId] = useState("");
  const [userId, setUserId] = useState("");
  const [petId, setPetId] = useState("");

  const validIds = [centerId, userId, petId].every((value) => !value || (Number.isInteger(Number(value)) && Number(value) > 0));
  const validDates = !dateFrom || !dateTo || dateFrom <= dateTo;
  const query = useQuery({
    queryKey: ["admin-reservations", page, status, paymentStatus, dateFrom, dateTo, centerId, userId, petId],
    enabled: validIds && validDates,
    queryFn: async () => (await adminApi.reservations({
      page, limit: LIMIT,
      ...(status ? { status } : {}),
      ...(paymentStatus ? { payment_status: paymentStatus } : {}),
      ...(dateFrom ? { date_from: dateFrom } : {}),
      ...(dateTo ? { date_to: dateTo } : {}),
      ...(centerId ? { center_id: Number(centerId) } : {}),
      ...(userId ? { user_id: Number(userId) } : {}),
      ...(petId ? { pet_id: Number(petId) } : {}),
    })).data,
  });
  const items = query.data?.items ?? [];
  const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.limit ?? LIMIT)));
  const resetPage = () => setPage(1);
  const clearFilters = () => {
    setStatus(""); setPaymentStatus(""); setDateFrom(""); setDateTo("");
    setCenterId(""); setUserId(""); setPetId(""); setPage(1);
  };

  return <>
    <SectionTitle title="مدیریت رزروها" description="رزروهای ثبت‌شده در تمام مراکز را جست‌وجو و بررسی کن." />
    <Card className="mb-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="وضعیت رزرو" value={status} onChange={(e) => { setStatus(e.target.value); resetPage(); }}>
          <option value="">همه وضعیت‌ها</option>{statusOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </Select>
        <Input label="وضعیت پرداخت (مقدار API)" placeholder="در صورت نیاز وارد کن" value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); resetPage(); }} />
        <JalaliDatePicker label="از تاریخ" value={dateFrom} onChange={(value) => { setDateFrom(value); resetPage(); }} />
        <JalaliDatePicker label="تا تاریخ" value={dateTo} min={dateFrom || undefined} onChange={(value) => { setDateTo(value); resetPage(); }} />
        <Input label="شناسه مرکز" type="number" min="1" value={centerId} onChange={(e) => { setCenterId(e.target.value); resetPage(); }} />
        <Input label="شناسه صاحب حیوان" type="number" min="1" value={userId} onChange={(e) => { setUserId(e.target.value); resetPage(); }} />
        <Input label="شناسه حیوان" type="number" min="1" value={petId} onChange={(e) => { setPetId(e.target.value); resetPage(); }} />
        <div className="flex items-end"><Button className="w-full" variant="secondary" onClick={clearFilters}>پاک‌کردن فیلترها</Button></div>
      </div>
      {!validDates && <p className="mt-3 text-xs text-rose-600">تاریخ شروع نباید بعد از تاریخ پایان باشد.</p>}
      {!validIds && <p className="mt-3 text-xs text-rose-600">شناسه‌ها باید عدد صحیح مثبت باشند.</p>}
    </Card>

    {!validDates || !validIds ? <EmptyState title="فیلتر نامعتبر است" description="مقادیر تاریخ و شناسه‌ها را اصلاح کن." /> :
      query.isLoading ? <p className="py-10 text-center text-slate-500">در حال دریافت رزروها…</p> :
      query.isError ? <EmptyState title="دریافت رزروها ممکن نشد" description="اتصال سرور یا دسترسی مدیر سیستم را بررسی کن." /> :
      !items.length ? <EmptyState title="رزروی پیدا نشد" description="فیلترها را تغییر بده یا پاک کن." /> :
      <>
        <p className="mb-3 text-xs text-slate-500">{query.data?.total ?? 0} رزرو</p>
        <div className="space-y-3">
          {items.map((item, index) => {
            const row = objectValue(item);
            const center = objectValue(row.center); const service = objectValue(row.service);
            const pet = objectValue(row.pet); const owner = objectValue(row.owner);
            const id = typeof row.id === "number" ? row.id : null;
            const currentStatus = textValue(row.status, "نامشخص");
            return <Card key={id ?? index}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><b className="text-slate-800">رزرو {id ? `#${id}` : ""}</b><Badge tone={statusTone(currentStatus)}>{statusNames[currentStatus] ?? currentStatus}</Badge></div>
                  <p className="mt-2 text-sm text-slate-600">{textValue(pet.name, "حیوان نامشخص")} · {textValue(service.name, "خدمت نامشخص")}</p>
                  <p className="mt-1 text-xs text-slate-500">مرکز: {textValue(center.name)} · صاحب حیوان: {textValue(owner.full_name)}</p>
                  <p className="mt-1 text-xs text-slate-500">{row.payment_type === "full" ? "پرداخت کامل" : row.payment_type === "prepayment" ? "پیش‌پرداخت" : "—"}</p>
                  {typeof row.start_date === "string" && typeof row.end_date === "string" ? <p className="mt-2 text-xs text-slate-500">{formatDate(row.start_date)} تا {formatDate(row.end_date)}</p> : typeof row.slot_start === "string" && <p className="mt-2 text-xs text-slate-500">{formatDateTime(row.slot_start)}{typeof row.slot_end === "string" ? ` تا ${formatDateTime(row.slot_end)}` : ""}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-bold text-emerald-700">{typeof row.total_price === "number" ? formatPrice(row.total_price) : "—"}</p>
                  {id && <Link to={`/dashboard/admin-reservations/${id}`}><Button size="sm" variant="secondary">جزئیات</Button></Link>}
                </div>
              </div>
            </Card>;
          })}
        </div>
      </>}
    {!query.isLoading && !query.isError && validDates && validIds && pages > 1 && <div className="mt-7"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
  </>;
}

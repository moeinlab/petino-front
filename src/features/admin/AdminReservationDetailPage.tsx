import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import { Badge, Button, Card, EmptyState, SectionTitle } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function display(value: unknown): string {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  return "—";
}
const labels: Record<string, string> = {
  id: "شناسه", name: "نام", full_name: "نام و نام خانوادگی", username: "نام کاربری", email: "ایمیل", phone: "شماره تماس",
  species: "گونه", breed: "نژاد", gender: "جنسیت", weight_kg: "وزن (کیلوگرم)", notes: "توضیحات", city: "شهر",
  address_text: "نشانی", type: "نوع مرکز", price: "هزینه", duration_minutes: "مدت (دقیقه)", status: "وضعیت",
  payment_method: "روش پرداخت", amount: "مبلغ", transaction_id: "شناسه تراکنش", created_at: "تاریخ ثبت",
};
function DataCard({ title, data }: { title: string; data: unknown }) {
  const entries = Object.entries(asObject(data)).filter(([, value]) => value === null || ["string", "number", "boolean"].includes(typeof value));
  return <Card><h2 className="mb-4 font-bold text-slate-800">{title}</h2>{entries.length ? <dl className="grid gap-3 sm:grid-cols-2">{entries.map(([key, value]) => <div key={key} className="min-w-0"><dt className="text-xs text-slate-400">{labels[key] ?? key}</dt><dd className="mt-1 break-words text-sm text-slate-700">{value === null ? "—" : display(value)}</dd></div>)}</dl> : <p className="text-sm text-slate-400">اطلاعات تکمیلی در پاسخ سرور موجود نیست.</p>}</Card>;
}

export default function AdminReservationDetailPage() {
  const { id } = useParams(); const reservationId = Number(id); const nav = useNavigate();
  const validId = Number.isInteger(reservationId) && reservationId > 0;
  const query = useQuery({ queryKey: ["admin-reservation", reservationId], queryFn: async () => (await adminApi.getReservation(reservationId)).data, enabled: validId });
  if (!validId) return <EmptyState title="شناسه رزرو معتبر نیست" description="شناسه واردشده باید یک عدد صحیح مثبت باشد." />;
  if (query.isLoading) return <p className="py-10 text-center text-slate-500">در حال دریافت جزئیات رزرو…</p>;
  if (query.isError || !query.data) return <Card><EmptyState title="جزئیات رزرو دریافت نشد" description="ممکن است رزرو وجود نداشته باشد یا دسترسی کافی نداشته باشی." /><div className="mt-4 text-center"><Button onClick={() => nav("/dashboard/admin-reservations")}>بازگشت به رزروها</Button></div></Card>;

  const reservation = query.data;
  const statusText = reservation.status;
  const tone = statusText === "confirmed" || statusText === "completed" ? "green" : statusText === "cancelled" || statusText === "expired" ? "red" : "yellow";
  const payments = Array.isArray(reservation.payments) ? reservation.payments : [];
  const owner = asObject(reservation.owner);
  const phone = typeof owner.phone === "string" ? owner.phone : null;
  return <>
    <SectionTitle title={`جزئیات رزرو #${reservation.id}`} description="اطلاعات رزرو، مرکز، خدمت، حیوان، صاحب حیوان و پرداخت‌ها." action={<Link to="/dashboard/admin-reservations"><Button variant="ghost">بازگشت به فهرست</Button></Link>} />
    <Card className="mb-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-sm text-slate-500">وضعیت رزرو</p><div className="mt-2"><Badge tone={tone}>{statusText}</Badge></div></div>
        <div className="text-left"><p className="text-xs text-slate-400">مبلغ کل</p><p className="mt-1 text-xl font-black text-emerald-700">{formatPrice(reservation.total_price)}</p></div>
      </div>
      <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
        <div><p className="text-xs text-slate-400">نوع پرداخت</p><p className="mt-1 text-sm">{reservation.payment_type === "full" ? "پرداخت کامل" : "پیش‌پرداخت"}</p></div>
        <div><p className="text-xs text-slate-400">{reservation.start_date ? "تاریخ ورود" : "زمان شروع"}</p><p className="mt-1 text-sm">{reservation.start_date ? formatDate(reservation.start_date) : reservation.slot_start ? formatDateTime(reservation.slot_start) : "—"}</p></div>
        <div><p className="text-xs text-slate-400">{reservation.end_date ? "تاریخ خروج" : "زمان پایان"}</p><p className="mt-1 text-sm">{reservation.end_date ? formatDate(reservation.end_date) : reservation.slot_end ? formatDateTime(reservation.slot_end) : "—"}</p></div>
        <div><p className="text-xs text-slate-400">پیش‌پرداخت</p><p className="mt-1 text-sm">{formatPrice(reservation.prepayment_amount)}</p></div>
        <div><p className="text-xs text-slate-400">مبلغ پرداخت‌شده</p><p className="mt-1 text-sm">{reservation.paid_amount === null ? "—" : formatPrice(reservation.paid_amount)}</p></div>
        <div><p className="text-xs text-slate-400">تاریخ ثبت</p><p className="mt-1 text-sm">{formatDateTime(reservation.created_at)}</p></div>
      </div>
    </Card>
    <div className="grid gap-4 lg:grid-cols-2">
      <DataCard title="اطلاعات مرکز" data={reservation.center} />
      <DataCard title="اطلاعات خدمت" data={reservation.service} />
      <DataCard title="اطلاعات حیوان" data={reservation.pet} />
      <Card><h2 className="mb-4 font-bold text-slate-800">صاحب حیوان</h2><dl className="grid gap-3 sm:grid-cols-2"><div><dt className="text-xs text-slate-400">نام و نام خانوادگی</dt><dd className="mt-1 text-sm">{display(owner.full_name)}</dd></div><div><dt className="text-xs text-slate-400">شناسه</dt><dd className="mt-1 text-sm">{display(owner.id)}</dd></div><div><dt className="text-xs text-slate-400">ایمیل</dt><dd className="mt-1 break-words text-sm">{display(owner.email)}</dd></div><div><dt className="text-xs text-slate-400">شماره تماس</dt><dd className="mt-1 text-sm">{phone ? <a className="font-semibold text-emerald-700" href={`tel:${phone}`} dir="ltr">{phone}</a> : "ثبت نشده"}</dd></div></dl></Card>
    </div>
    <Card className="mt-4"><h2 className="mb-4 font-bold text-slate-800">پرداخت‌ها</h2>{payments.length ? <div className="space-y-3">{payments.map((payment, index) => <div key={index} className="rounded-xl bg-slate-50 p-4"><dl className="grid gap-3 sm:grid-cols-2">{Object.entries(asObject(payment)).filter(([, value]) => value === null || ["string", "number", "boolean"].includes(typeof value)).map(([key, value]) => <div key={key}><dt className="text-xs text-slate-400">{labels[key] ?? key}</dt><dd className="mt-1 break-words text-sm">{value === null ? "—" : display(value)}</dd></div>)}</dl></div>)}</div> : <p className="text-sm text-slate-400">اطلاعات پرداختی برای این رزرو ثبت نشده است.</p>}</Card>
  </>;
}

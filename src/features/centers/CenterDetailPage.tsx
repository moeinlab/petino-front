import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { centersApi } from "../../api/centers";
import { Badge, Button, Card, EmptyState } from "../../components/ui";
import { centerTypeIcon, centerTypeLabel, formatPrice } from "../../lib/formatters";

export default function CenterDetailPage() {
  const id = Number(useParams().id);
  const center = useQuery({ queryKey: ["center", id], queryFn: async () => (await centersApi.get(id)).data, enabled: !!id });
  const services = useQuery({ queryKey: ["center-services", id], queryFn: async () => (await centersApi.services(id)).data, enabled: !!id });
  if (center.isLoading) return <div className="container-page py-20 text-center">در حال بارگذاری...</div>;
  if (center.isError || !center.data) return <div className="container-page py-20"><EmptyState title="مرکز پیدا نشد" description="ممکن است مرکز حذف شده یا در دسترس نباشد." /></div>;
  const c = center.data;
  return <div className="container-page py-12">
    <Link to="/centers" className="text-sm font-semibold text-emerald-700">← بازگشت به مراکز</Link>
    <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
      <Card>
        <div className="mb-5 flex h-48 items-center justify-center rounded-2xl bg-emerald-50 text-7xl">{centerTypeIcon(c.type)}</div>
        <Badge>{centerTypeLabel(c.type)}</Badge>
        <h1 className="mt-3 text-3xl font-black">{c.name}</h1>
        <p className="mt-3 leading-8 text-slate-500">{c.description}</p>
        <div className="mt-6 space-y-2 text-sm text-slate-600"><p>📍 {c.address_text}، {c.city}</p><p>☎ {c.phone}</p>
          {c.rating_avg !== null && <p>امتیاز: {c.rating_avg} ({c.rating_count} نظر)</p>}
        </div>
        {c.acceptance_conditions && <div className="mt-5 rounded-xl bg-slate-50 p-4"><b>شرایط پذیرش</b><p className="mt-2 text-sm leading-7 text-slate-600">{c.acceptance_conditions}</p></div>}
        <div className="mt-5"><b>ساعات کاری</b><div className="mt-2 grid grid-cols-2 gap-2 text-sm text-slate-600">{c.working_hours.map((hour) => <div key={hour.day_of_week}>{["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"][hour.day_of_week]}: {hour.is_closed ? "تعطیل" : `${hour.open_time} تا ${hour.close_time}`}</div>)}</div></div>
      </Card>
      <Card>
        <h2 className="mb-4 text-xl font-extrabold">خدمات قابل رزرو</h2>
        {services.isLoading ? <p className="text-sm text-slate-500">در حال دریافت خدمات...</p>
          : services.isError ? <p className="text-sm text-rose-600">دریافت خدمات با خطا مواجه شد.</p>
            : services.data?.items.length ? <div className="space-y-3">{services.data.items.map((service) => <div key={service.id} className="rounded-xl border border-slate-100 p-4">
              <div className="font-bold">{service.name}</div><p className="mt-1 text-xs text-slate-500">{c.type === "boarding" ? `ظرفیت روزانه: ${service.daily_capacity ?? "—"}` : `${service.duration_minutes ?? "—"} دقیقه`}</p>
              <div className="mt-3 flex items-center justify-between"><b className="text-emerald-700">{formatPrice(service.price)}{c.type === "boarding" ? " / روز" : ""}</b><Link to={`/reservations/new?center=${id}&service=${service.id}`}><Button size="sm">{c.type === "boarding" ? "رزرو اقامت" : c.type === "daycare" ? "رزرو نگهداری" : "رزرو نوبت"}</Button></Link></div>
            </div>)}</div> : <p className="text-sm text-slate-500">هنوز خدمتی برای این مرکز ثبت نشده.</p>}
      </Card>
    </div>
  </div>;
}

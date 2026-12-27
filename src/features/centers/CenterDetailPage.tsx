import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { centersApi } from "../../api/centers";
import { Badge, Button, Card, EmptyState } from "../../components/ui";
import { centerTypeIcon, centerTypeLabel, formatPrice } from "../../lib/formatters";
import { getCenterFallbackPhoto, getCenterPhoto, getMediaUrl } from "../../lib/center-images";

const weekDays = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

export default function CenterDetailPage() {
  const id = Number(useParams().id);
  const center = useQuery({ queryKey: ["center", id], queryFn: async () => (await centersApi.get(id)).data, enabled: !!id });
  const services = useQuery({ queryKey: ["center-services", id], queryFn: async () => (await centersApi.services(id)).data, enabled: !!id });
  if (center.isLoading) return <div className="container-page space-y-5 py-16"><div className="h-72 animate-pulse rounded-[2rem] bg-[#edf1e9]"/><div className="h-8 w-1/3 animate-pulse rounded bg-slate-100"/></div>;
  if (center.isError || !center.data) return <div className="container-page py-20"><EmptyState title="مرکز پیدا نشد" description="ممکن است مرکز حذف شده یا در دسترس نباشد." /></div>;
  const c = center.data;
  const fallbackPhoto = getCenterFallbackPhoto(c.type, c.id);

  return <main className="container-page py-9 md:py-12">
    <Link to="/centers" className="inline-flex items-center gap-2 text-sm font-semibold text-[#52734f] transition hover:-translate-x-1">← بازگشت به مراکز</Link>
    <section className="center-detail-hero relative mt-5 min-h-[310px] overflow-hidden rounded-[2rem] bg-[#e8eee3] shadow-[0_24px_70px_rgba(37,58,40,.12)] md:min-h-[390px]">
      <img src={getCenterPhoto(c.type, c.id, c.photo_url)} alt={`تصویر ${c.name}`} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackPhoto; }} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#15251a]/90 via-[#15251a]/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-10">
        <div className="mb-4 flex flex-wrap items-center gap-2"><Badge>{centerTypeLabel(c.type)}</Badge><span className="rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur">{c.city}</span></div>
        <h1 className="text-3xl font-black leading-tight md:text-5xl">{c.name}</h1>
        {c.rating_avg !== null && <p className="mt-3 text-sm text-white/85">★ {Number(c.rating_avg).toFixed(1)} از ۵ · {c.rating_count} نظر</p>}
      </div>
      <div className="absolute left-5 top-5 hidden rounded-full border border-white/25 bg-white/15 px-4 py-2 text-sm text-white backdrop-blur sm:block">{centerTypeIcon(c.type)} پتینو، همراه انتخاب بهتر</div>
    </section>

    <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1.15fr_.85fr]">
      <div className="space-y-6">
        <Card className="p-6 md:p-7">
          <p className="section-kicker mb-2">درباره مجموعه</p>
          <h2 className="text-xl font-extrabold text-[#304a35]">آشنایی با {c.name}</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-8 text-slate-600">{c.description || "توضیحاتی برای این مرکز ثبت نشده است."}</p>
          <div className="mt-6 grid gap-3 border-t border-[#edf0e9] pt-5 sm:grid-cols-2">
            <div className="rounded-xl bg-[#f5f7f1] p-4"><span className="text-xs text-slate-400">نشانی</span><p className="mt-2 text-sm font-semibold leading-7 text-[#405644]">📍 {c.address_text}، {c.city}</p></div>
            <div className="rounded-xl bg-[#f5f7f1] p-4"><span className="text-xs text-slate-400">شماره تماس</span><p className="mt-2 text-sm font-semibold text-[#405644]">☎ {c.phone}</p></div>
          </div>
          {c.acceptance_conditions && <div className="mt-5 rounded-xl border border-[#e8eee3] bg-[#fafbf8] p-4"><b className="text-sm text-[#405644]">شرایط پذیرش</b><p className="mt-2 text-sm leading-7 text-slate-600">{c.acceptance_conditions}</p></div>}
        </Card>
        <Card className="p-6 md:p-7">
          <p className="section-kicker mb-2">برنامه مجموعه</p><h2 className="text-xl font-extrabold text-[#304a35]">ساعات کاری</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">{c.working_hours.map((hour) => <div key={hour.day_of_week} className="flex items-center justify-between gap-3 rounded-xl bg-[#f6f7f3] px-4 py-3 text-sm"><span className="font-semibold text-slate-600">{weekDays[hour.day_of_week]}</span><span className={hour.is_closed ? "text-rose-500" : "font-bold text-[#52734f]"}>{hour.is_closed ? "تعطیل" : `${hour.open_time} تا ${hour.close_time}`}</span></div>)}</div>
        </Card>
      </div>
      <Card className="sticky top-24 p-6 md:p-7">
        <p className="section-kicker mb-2">خدمات قابل رزرو</p><h2 className="text-xl font-extrabold text-[#304a35]">خدمات این مرکز</h2>
        {services.isLoading ? <div className="mt-5 space-y-3"><div className="h-24 animate-pulse rounded-xl bg-slate-100"/><div className="h-24 animate-pulse rounded-xl bg-slate-100"/></div>
          : services.isError ? <p className="mt-5 text-sm text-rose-600">دریافت خدمات با خطا مواجه شد.</p>
            : services.data?.items.length ? <div className="mt-5 space-y-3">{services.data.items.map((service) => <div key={service.id} className="rounded-2xl border border-[#e9eee5] p-4 transition hover:border-[#cbdac5] hover:shadow-md">
              {service.photo_url && <img src={getMediaUrl(service.photo_url)} alt={`تصویر خدمت ${service.name}`} loading="lazy" className="mb-3 h-36 w-full rounded-xl object-cover" />}<div className="font-extrabold text-[#354b38]">{service.name}</div><p className="mt-1 text-xs leading-6 text-slate-500">{c.type === "boarding" ? `ظرفیت روزانه: ${service.daily_capacity ?? "—"}` : `${service.duration_minutes ?? "—"} دقیقه`}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><b className="text-[#52734f]">{formatPrice(service.price)}{c.type === "boarding" ? " / روز" : ""}</b><Link to={`/reservations/new?center=${id}&service=${service.id}`}><Button size="sm">{c.type === "boarding" ? "رزرو اقامت" : c.type === "daycare" ? "رزرو نگهداری" : "رزرو نوبت"}</Button></Link></div>
            </div>)}</div> : <p className="mt-5 rounded-xl bg-[#f6f7f3] p-4 text-sm text-slate-500">هنوز خدمتی برای این مرکز ثبت نشده.</p>}
      </Card>
    </div>
  </main>;
}

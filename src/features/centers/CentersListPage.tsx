import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { centersApi } from "../../api/centers";
import { Card, Input, Select, SectionTitle, Badge, EmptyState, Pagination } from "../../components/ui";
import { centerTypeIcon, centerTypeLabel } from "../../lib/formatters";
import { getCenterFallbackPhoto, getCenterPhoto } from "../../lib/center-images";
import type { CenterType } from "../../types";

const PAGE_LIMIT = 12;
const validCenterTypes: CenterType[] = ["vet", "grooming", "boarding", "daycare"];

export default function CentersListPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [type, setType] = useState(() => {
    const value = searchParams.get("type");
    return value && validCenterTypes.includes(value as CenterType) ? value : "all";
  });
  const [city, setCity] = useState(() => searchParams.get("city") ?? "");
  const [openNow, setOpenNow] = useState(false);
  const [page, setPage] = useState(1);
  const cities = useQuery({ queryKey: ["center-cities"], queryFn: async () => (await centersApi.cities()).data });
  const { data, isLoading, isError } = useQuery({
    queryKey: ["centers", type, city, openNow, page],
    queryFn: async () => (await centersApi.list({ type: type === "all" ? undefined : type as CenterType, city: city || undefined, open_now: openNow || undefined, page, limit: PAGE_LIMIT })).data,
  });
  const items = (data?.items ?? []).filter((center) =>
    !query || `${center.name} ${center.city}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / (data?.limit ?? PAGE_LIMIT)));

  return <main className="container-page py-10 md:py-14">
    <div className="mb-9 animate-rise">
      <p className="section-kicker mb-2">یک انتخاب خوب برای دوست کوچولوت</p>
      <SectionTitle title="مراکز خدماتی پتینو" description="از میان مراکز دامپزشکی، آرایش، اقامت و نگهداری روزانه، بهترین گزینه را پیدا کن." />
      <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <span className="rounded-full bg-[#edf3e9] px-3 py-2 text-[#456747]">مراکز منتخب پتینو</span>
        <span>اطلاعات و خدمات هر مرکز را قبل از رزرو بررسی کن.</span>
      </div>
    </div>

    <section className="center-filter-panel mb-8 rounded-[1.7rem] border border-[#e9eee5] bg-white/90 p-4 soft-shadow md:p-5" aria-label="فیلتر مراکز">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div><h2 className="font-extrabold text-[#304a35]">جست‌وجوی مرکز مناسب</h2><p className="mt-1 text-xs text-slate-400">فیلترها را برای پیدا کردن سریع‌تر تنظیم کن.</p></div>
        <span className="hidden rounded-full bg-[#f3f5ef] px-3 py-1.5 text-xs text-[#688064] sm:inline-flex">جست‌وجوی هوشمند</span>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1fr_190px_190px_auto]">
        <Input placeholder="نام مرکز یا شهر را بنویس..." value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        <Select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
          <option value="all">همه مراکز</option><option value="vet">دامپزشکی</option><option value="grooming">آرایشگاه حیوانات</option><option value="boarding">اقامت</option><option value="daycare">نگهداری روزانه</option>
        </Select>
        <Select value={city} onChange={e => { setCity(e.target.value); setPage(1); }}><option value="">همه شهرها</option>{(cities.data?.cities ?? []).map(item => <option key={item} value={item}>{item}</option>)}</Select>
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600"><input type="checkbox" checked={openNow} onChange={e => { setOpenNow(e.target.checked); setPage(1); }} className="accent-emerald-700"/> فقط مراکز باز</label>
      </div>
    </section>

    <div className="mb-5 flex items-center justify-between gap-3">
      <h2 className="text-lg font-extrabold text-[#304a35]">مراکز قابل رزرو</h2>
      {!isLoading && !isError && <span className="text-xs text-slate-400">{data?.total ?? items.length} مرکز</span>}
    </div>

    {isLoading ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="overflow-hidden rounded-[1.7rem] bg-white soft-shadow"><div className="h-52 animate-pulse bg-[#edf1e9]" /><div className="space-y-3 p-5"><div className="h-4 w-1/3 animate-pulse rounded bg-slate-100"/><div className="h-5 w-2/3 animate-pulse rounded bg-slate-100"/><div className="h-3 w-full animate-pulse rounded bg-slate-100"/></div></div>)}</div>
      : isError ? <EmptyState title="دریافت مراکز ممکن نشد" description="اتصال بک‌اند را بررسی کن و دوباره تلاش کن." />
        : items.length === 0 ? <EmptyState title="مرکزی پیدا نشد" description="عبارت جست‌وجو یا فیلترها رو تغییر بده." />
          : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((center, index) => {
              const fallbackPhoto = getCenterFallbackPhoto(center.type, center.id);
              return <Link key={center.id} to={`/centers/${center.id}`} className="center-card group block animate-rise" style={{ animationDelay: `${Math.min(index, 8) * 65}ms` }}>
                <Card className="h-full overflow-hidden p-0 transition duration-300 group-hover:-translate-y-1">
                  <div className="center-card-image relative h-52 overflow-hidden bg-[#edf2e9]">
                    <img
                      src={getCenterPhoto(center.type, center.id, center.photo_url)}
                      alt={`تصویر مرکز ${center.name}`}
                      loading="lazy"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackPhoto; }}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#17251b]/65 via-transparent to-black/5" />
                    <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between gap-3">
                      <span className="rounded-full border border-white/30 bg-white/90 px-3 py-1.5 text-xs font-bold text-[#3d5a40] backdrop-blur">{centerTypeLabel(center.type)}</span>
                      {center.rating_avg !== null && <span className="rounded-full bg-[#fff9e9]/95 px-3 py-1.5 text-xs font-extrabold text-[#84652b]">★ {Number(center.rating_avg).toFixed(1)} <span className="font-normal">({center.rating_count})</span></span>}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="mb-2 flex items-center justify-between gap-3"><span className="text-xs font-medium text-slate-400">{center.city}</span><span className="text-lg" aria-hidden="true">{centerTypeIcon(center.type)}</span></div>
                    <h3 className="text-lg font-extrabold text-[#2e4432] transition group-hover:text-[#52734f]">{center.name}</h3>
                    <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-7 text-slate-500">{center.address_text}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#edf0e9] pt-4 text-sm font-bold text-[#52734f]">
                      <span>مشاهده خدمات و جزئیات</span><span className="transition group-hover:-translate-x-1" aria-hidden="true">←</span>
                    </div>
                  </div>
                </Card>
              </Link>;
            })}
          </div>}
    {!isLoading && !isError && pages > 1 && <div className="mt-9"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
  </main>;
}

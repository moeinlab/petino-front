import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { centersApi } from "../../api/centers";
import { Card, Input, Select, SectionTitle, Badge, EmptyState, Pagination } from "../../components/ui";
import { centerTypeIcon, centerTypeLabel } from "../../lib/formatters";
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
    !query || \`\${center.name} \${center.city}\`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / (data?.limit ?? PAGE_LIMIT)));

  return <div className="container-page py-12">
    <SectionTitle eyebrow="انتخاب مطمئن" title="مراکز خدماتی پتینو" description="مرکز مناسب دوست کوچولوت رو پیدا کن." />
    <div className="mb-7 grid gap-3 rounded-2xl bg-white p-4 soft-shadow md:grid-cols-2 lg:grid-cols-[1fr_190px_190px_auto]">
      <Input placeholder="جست‌وجوی نام مرکز یا شهر..." value={query} onChange={(e) => setQuery(e.target.value)} />
      <Select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
        <option value="all">همه مراکز</option><option value="vet">دامپزشکی</option><option value="grooming">آرایشگاه حیوانات</option><option value="boarding">اقامت</option><option value="daycare">نگهداری روزانه</option>
      </Select>
      <Select value={city} onChange={e => { setCity(e.target.value); setPage(1); }}><option value="">همه شهرها</option>{(cities.data?.cities ?? []).map(item => <option key={item} value={item}>{item}</option>)}</Select>
      <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600"><input type="checkbox" checked={openNow} onChange={e => { setOpenNow(e.target.checked); setPage(1); }} className="accent-emerald-700"/> فقط مراکز باز</label>
    </div>
    {isLoading ? <p className="py-16 text-center text-slate-500">در حال دریافت مراکز...</p>
      : isError ? <EmptyState title="دریافت مراکز ممکن نشد" description="اتصال بک‌اند را بررسی کن و دوباره تلاش کن." />
        : items.length === 0 ? <EmptyState title="مرکزی پیدا نشد" description="عبارت جست‌وجو یا فیلترها رو تغییر بده." />
          : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((center) => <Link key={center.id} to={\`/centers/\${center.id}\`}>
              <Card className="h-full overflow-hidden p-0 transition hover:-translate-y-1">
                <div className="flex h-40 items-center justify-center bg-gradient-to-br from-emerald-50 to-[#e6efe7] text-6xl">{centerTypeIcon(center.type)}</div>
                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between"><Badge>{centerTypeLabel(center.type)}</Badge><span className="text-xs text-slate-400">{center.city}</span></div>
                  <h3 className="text-lg font-extrabold">{center.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-7 text-slate-500">{center.address_text}</p>
                  <div className="mt-4 border-t border-slate-100 pt-4 text-sm font-bold text-emerald-700">مشاهده خدمات و جزئیات ←</div>
                </div>
              </Card>
            </Link>)}
          </div>}
    {!isLoading && !isError && pages > 1 && <div className="mt-8"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
  </div>;
}

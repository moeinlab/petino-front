import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { AdminService } from "../../types";
import { Badge, Button, Card, EmptyState, Input, Pagination, SectionTitle, Select, ConfirmDialog } from "../../components/ui";
import { formatPrice } from "../../lib/formatters";
import { useToast } from "../../hooks/useToast";

const LIMIT = 12;
export default function AdminServicesListPage() {
  const [page, setPage] = useState(1); const [name, setName] = useState(""); const [city, setCity] = useState(""); const [active, setActive] = useState(""); const [target, setTarget] = useState<AdminService | null>(null);
  const qc = useQueryClient(); const toast = useToast();
  const query = useQuery({ queryKey: ["admin-services", page, name, city, active], queryFn: async () => (await adminApi.services({ page, limit: LIMIT, ...(name ? { name } : {}), ...(city ? { city } : {}), ...(active ? { is_active: active === "true" } : {}) })).data });
  const toggle = useMutation({ mutationFn: () => target ? adminApi.updateService(target.id, { is_active: !target.is_active }) : Promise.reject(), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-services"] }); setTarget(null); toast.show("وضعیت خدمت تغییر کرد.", "success"); }, onError: () => toast.show("تغییر وضعیت خدمت انجام نشد.", "error") });
  const items = query.data?.items ?? []; const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / LIMIT));
  return <><SectionTitle title="مدیریت خدمات" description="خدمات مراکز را مشاهده و فعال یا غیرفعال کن." action={<Link to="/dashboard/services/new"><Button>＋ افزودن خدمت</Button></Link>} />
    <Card className="mb-5 grid gap-3 md:grid-cols-3"><Input label="نام خدمت" value={name} onChange={e => { setName(e.target.value); setPage(1); }} /><Input label="شهر مرکز" value={city} onChange={e => { setCity(e.target.value); setPage(1); }} /><Select label="وضعیت خدمت" value={active} onChange={e => { setActive(e.target.value); setPage(1); }}><option value="">همه</option><option value="true">فعال</option><option value="false">غیرفعال</option></Select></Card>
    {query.isLoading ? <p>در حال دریافت خدمات…</p> : query.isError ? <EmptyState title="دریافت خدمات ممکن نشد" description="اتصال سرور را بررسی کن." /> : !items.length ? <EmptyState title="خدمتی پیدا نشد" description="هنوز خدمتی با این مشخصات ثبت نشده است." /> : <div className="grid gap-4 md:grid-cols-2">{items.map(service => <Card key={service.id}><div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">{service.name}</h3><p className="mt-1 text-xs text-slate-500">{String(service.center["name"] ?? `مرکز #${service.center_id}`)}</p></div><Badge tone={service.is_active ? "green" : "orange"}>{service.is_active ? "فعال" : "غیرفعال"}</Badge></div><p className="mt-3 text-sm text-slate-500">{service.description || "بدون توضیحات"}</p><div className="mt-4 grid grid-cols-2 gap-3 text-sm"><p>مدت: <b>{service.duration_minutes} دقیقه</b></p><p>ظرفیت: <b>{service.capacity_per_slot}</b></p></div><p className="mt-3 font-bold text-emerald-700">{formatPrice(service.price)}</p><div className="mt-4 flex justify-end gap-2"><Link to={`/dashboard/services/${service.id}/edit`}><Button size="sm" variant="secondary">ویرایش</Button></Link><Button size="sm" variant={service.is_active ? "danger" : "secondary"} onClick={() => setTarget(service)}>{service.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}</Button></div></Card>)}</div>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-6"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
    <ConfirmDialog open={!!target} onClose={() => setTarget(null)} onConfirm={() => toggle.mutate()} title={target?.is_active ? "غیرفعال‌سازی خدمت" : "فعال‌سازی خدمت"}>{target?.is_active ? "این خدمت غیرفعال شود؟ خدمت حذف نمی‌شود و می‌توان بعداً دوباره فعالش کرد." : "این خدمت دوباره برای رزرو فعال شود؟"}</ConfirmDialog>
  </>;
}

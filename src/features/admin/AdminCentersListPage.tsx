import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { AdminCenter } from "../../types";
import { Badge, Button, Card, EmptyState, Input, Pagination, SectionTitle, Select, ConfirmDialog, Textarea, Modal } from "../../components/ui";
import { useToast } from "../../hooks/useToast";
import { getMediaUrl } from "../../lib/center-images";

const LIMIT = 12;
const statusLabel: Record<string, string> = { draft: "پیش‌نویس", pending_review: "در انتظار بررسی", approved: "تأییدشده", rejected: "ردشده", suspended: "تعلیق‌شده" };
export default function AdminCentersListPage() {
  const [page, setPage] = useState(1); const [name, setName] = useState(""); const [city, setCity] = useState(""); const [status, setStatus] = useState("");
  const [target, setTarget] = useState<AdminCenter | null>(null); const [reason, setReason] = useState(""); const [detail, setDetail] = useState<AdminCenter | null>(null); const [loadingDetail, setLoadingDetail] = useState(false); const qc = useQueryClient(); const toast = useToast();
  const query = useQuery({ queryKey: ["admin-centers", page, name, city, status], queryFn: async () => (await adminApi.centers({ page, limit: LIMIT, ...(name ? { name } : {}), ...(city ? { city } : {}), ...(status ? { status } : {}) })).data });
  const action = useMutation({ mutationFn: async () => target ? (target.status === "suspended" ? adminApi.activateCenter(target.id) : adminApi.suspendCenter(target.id, reason || null)) : Promise.reject(), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-centers"] }); setTarget(null); setReason(""); toast.show("وضعیت مرکز به‌روزرسانی شد.", "success"); }, onError: () => toast.show("تغییر وضعیت مرکز انجام نشد.", "error") });
  const inspect = async (id: number) => { setDetail(null); setLoadingDetail(true); try { setDetail((await adminApi.getCenterById(id)).data); } catch { toast.show("دریافت جزئیات مرکز انجام نشد.", "error"); } finally { setLoadingDetail(false); } };
  const items = query.data?.items ?? []; const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / LIMIT));
  return <><SectionTitle title="مدیریت مراکز" description="مشاهده، ویرایش و مدیریت وضعیت مراکز ثبت‌شده." />
    <Card className="mb-5 grid gap-3 md:grid-cols-3"><Input label="نام مرکز" value={name} onChange={e => { setName(e.target.value); setPage(1); }} placeholder="جست‌وجوی نام" /><Input label="شهر" value={city} onChange={e => { setCity(e.target.value); setPage(1); }} placeholder="نام شهر" /><Select label="وضعیت" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">همه وضعیت‌ها</option><option value="pending_review">در انتظار بررسی</option><option value="approved">تأییدشده</option><option value="rejected">ردشده</option><option value="suspended">تعلیق‌شده</option></Select></Card>
    {query.isLoading ? <p>در حال دریافت مراکز…</p> : query.isError ? <EmptyState title="دریافت مراکز ممکن نشد" description="اتصال سرور و دسترسی ادمین را بررسی کن." /> : !items.length ? <EmptyState title="مرکزی پیدا نشد" description="با تغییر فیلترها دوباره تلاش کن." /> : <Card><div className="divide-y divide-slate-100">{items.map(center => <div key={center.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><b>{center.name}</b><Badge tone={center.status === "approved" ? "green" : center.status === "suspended" ? "orange" : center.status === "rejected" ? "red" : "yellow"}>{statusLabel[center.status] ?? center.status}</Badge></div><p className="mt-1 text-xs text-slate-500">{center.city} · {center.type === "vet" ? "دامپزشکی" : center.type === "grooming" ? "آرایشگاه حیوانات" : center.type === "boarding" ? "اقامت" : "نگهداری روزانه"} · مالک: {center.owner?.full_name ?? "—"}</p><p className="mt-1 text-xs text-slate-400">{center.phone} · {center.address_text}</p></div><div className="flex flex-wrap gap-2"><Button size="sm" variant="ghost" onClick={() => inspect(center.id)}>جزئیات</Button><Link to={`/dashboard/centers/${center.id}/edit`}><Button size="sm" variant="secondary">ویرایش</Button></Link><Button size="sm" variant={center.status === "suspended" ? "secondary" : "danger"} onClick={() => { setTarget(center); setReason(""); }}>{center.status === "suspended" ? "فعال‌سازی" : "تعلیق"}</Button></div></div>)}</div></Card>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-6"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
    <Modal open={!!detail || loadingDetail} onClose={() => setDetail(null)} title="جزئیات کامل مرکز">
      <div className="max-h-[65vh] space-y-4 overflow-y-auto">
        {loadingDetail ? <p className="py-8 text-center text-slate-500">در حال دریافت اطلاعات…</p> : detail ? <>
          {detail.photo_url && <img src={getMediaUrl(detail.photo_url)} alt={detail.name} className="h-40 w-full rounded-xl object-cover" />}
          <div className="grid gap-2 text-sm sm:grid-cols-2"><p><b>مرکز:</b> {detail.name}</p><p><b>نوع:</b> {detail.type}</p><p><b>شهر:</b> {detail.city}</p><p><b>تلفن:</b> {detail.phone}</p><p className="sm:col-span-2"><b>نشانی:</b> {detail.address_text}</p></div>
          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">{detail.description}</p>
          <section className="rounded-xl bg-slate-50 p-3"><b>پروفایل مدیر مرکز</b><div className="mt-2 grid gap-2 text-sm sm:grid-cols-2"><p>نام: {detail.owner.full_name}</p><p>نام کاربری: {detail.owner.username}</p><p>ایمیل: {detail.owner.email}</p><p>تلفن: {detail.owner.phone || "—"}</p></div></section>
          <section><b>خدمات ({detail.services.length})</b><div className="mt-2 space-y-2">{detail.services.map(service => <div key={service.id} className="rounded-lg border border-slate-100 p-3 text-sm"><div className="flex justify-between gap-2"><b>{service.name}</b><Badge tone={service.is_active ? "green" : "red"}>{service.is_active ? "فعال" : "غیرفعال"}</Badge></div><p className="mt-1 text-slate-500">{service.description}</p><p className="mt-1">قیمت: {service.price.toLocaleString("fa-IR")} تومان</p></div>)}</div></section>
          <section><b>مدارک</b>{detail.documents.length ? <ul className="mt-2 space-y-1">{detail.documents.map(doc => <li key={doc.id}><a href={getMediaUrl(doc.file_url)} target="_blank" rel="noreferrer" className="text-sm text-emerald-700 underline">{doc.doc_type} · مشاهده فایل</a></li>)}</ul> : <p className="mt-1 text-sm text-slate-500">مدرکی ثبت نشده است.</p>}</section>
        </> : null}
      </div>
    </Modal>
    <ConfirmDialog open={!!target} onClose={() => setTarget(null)} onConfirm={() => action.mutate()} title={target?.status === "suspended" ? "فعال‌سازی مرکز" : "تعلیق مرکز"}>{target?.status === "suspended" ? "این مرکز دوباره فعال شود؟" : <div className="space-y-3"><p>با تعلیق مرکز، دسترسی آن محدود خواهد شد. دلیل تعلیق را وارد کن (اختیاری).</p><Textarea rows={3} value={reason} onChange={e => setReason(e.target.value)} placeholder="دلیل تعلیق" /></div>}</ConfirmDialog>
  </>;
}

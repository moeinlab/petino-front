import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { AdminCenter } from "../../types";
import { Badge, Button, Card, EmptyState, Input, Pagination, SectionTitle, Select, ConfirmDialog, Textarea } from "../../components/ui";
import { useToast } from "../../hooks/useToast";

const LIMIT = 12;
const statusLabel: Record<string, string> = { draft: "پیش‌نویس", pending_review: "در انتظار بررسی", approved: "تأییدشده", rejected: "ردشده", suspended: "تعلیق‌شده" };
export default function AdminCentersListPage() {
  const [page, setPage] = useState(1); const [name, setName] = useState(""); const [city, setCity] = useState(""); const [status, setStatus] = useState("");
  const [target, setTarget] = useState<AdminCenter | null>(null); const [reason, setReason] = useState(""); const qc = useQueryClient(); const toast = useToast();
  const query = useQuery({ queryKey: ["admin-centers", page, name, city, status], queryFn: async () => (await adminApi.centers({ page, limit: LIMIT, ...(name ? { name } : {}), ...(city ? { city } : {}), ...(status ? { status } : {}) })).data });
  const action = useMutation({ mutationFn: async () => target ? (target.status === "suspended" ? adminApi.activateCenter(target.id) : adminApi.suspendCenter(target.id, reason || null)) : Promise.reject(), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-centers"] }); setTarget(null); setReason(""); toast.show("وضعیت مرکز به‌روزرسانی شد.", "success"); }, onError: () => toast.show("تغییر وضعیت مرکز انجام نشد.", "error") });
  const items = query.data?.items ?? []; const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / LIMIT));
  return <><SectionTitle title="مدیریت مراکز" description="مشاهده، ویرایش و مدیریت وضعیت مراکز ثبت‌شده." />
    <Card className="mb-5 grid gap-3 md:grid-cols-3"><Input label="نام مرکز" value={name} onChange={e => { setName(e.target.value); setPage(1); }} placeholder="جست‌وجوی نام" /><Input label="شهر" value={city} onChange={e => { setCity(e.target.value); setPage(1); }} placeholder="نام شهر" /><Select label="وضعیت" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">همه وضعیت‌ها</option><option value="pending_review">در انتظار بررسی</option><option value="approved">تأییدشده</option><option value="rejected">ردشده</option><option value="suspended">تعلیق‌شده</option></Select></Card>
    {query.isLoading ? <p>در حال دریافت مراکز…</p> : query.isError ? <EmptyState title="دریافت مراکز ممکن نشد" description="اتصال سرور و دسترسی ادمین را بررسی کن." /> : !items.length ? <EmptyState title="مرکزی پیدا نشد" description="با تغییر فیلترها دوباره تلاش کن." /> : <Card><div className="divide-y divide-slate-100">{items.map(center => <div key={center.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><b>{center.name}</b><Badge tone={center.status === "approved" ? "green" : center.status === "suspended" ? "orange" : center.status === "rejected" ? "red" : "yellow"}>{statusLabel[center.status] ?? center.status}</Badge></div><p className="mt-1 text-xs text-slate-500">{center.city} · {center.type === "vet" ? "دامپزشکی" : center.type === "grooming" ? "آرایشگاه حیوانات" : center.type === "boarding" ? "اقامت" : "نگهداری روزانه"} · مالک: {center.owner?.full_name ?? "—"}</p><p className="mt-1 text-xs text-slate-400">{center.phone} · {center.address_text}</p></div><div className="flex gap-2"><Link to={`/dashboard/centers/${center.id}/edit`}><Button size="sm" variant="secondary">ویرایش</Button></Link><Button size="sm" variant={center.status === "suspended" ? "secondary" : "danger"} onClick={() => { setTarget(center); setReason(""); }}>{center.status === "suspended" ? "فعال‌سازی" : "تعلیق"}</Button></div></div>)}</div></Card>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-6"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
    <ConfirmDialog open={!!target} onClose={() => setTarget(null)} onConfirm={() => action.mutate()} title={target?.status === "suspended" ? "فعال‌سازی مرکز" : "تعلیق مرکز"}>{target?.status === "suspended" ? "این مرکز دوباره فعال شود؟" : <div className="space-y-3"><p>با تعلیق مرکز، دسترسی آن محدود خواهد شد. دلیل تعلیق را وارد کن (اختیاری).</p><Textarea rows={3} value={reason} onChange={e => setReason(e.target.value)} placeholder="دلیل تعلیق" /></div>}</ConfirmDialog>
  </>;
}

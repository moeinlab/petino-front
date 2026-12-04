import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "../../api/notifications";
import { Button, Card, EmptyState, Pagination, SectionTitle, Badge } from "../../components/ui";
import { useState } from "react";
import { useToast } from "../../hooks/useToast";
const LIMIT = 15;
export default function NotificationsPage() {
  const [page, setPage] = useState(1); const qc = useQueryClient(); const toast = useToast();
  const query = useQuery({ queryKey: ["notifications", page], queryFn: async () => (await notificationsApi.list({ page, limit: LIMIT })).data });
  const readOne = useMutation({ mutationFn: (id: number) => notificationsApi.read(id), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["notifications"] }); await qc.invalidateQueries({ queryKey: ["notification-unread-count"] }); }, onError: () => toast.show("علامت‌گذاری اعلان انجام نشد.", "error") });
  const readAll = useMutation({ mutationFn: () => notificationsApi.readAll(), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["notifications"] }); await qc.invalidateQueries({ queryKey: ["notification-unread-count"] }); toast.show("همه اعلان‌ها خوانده شدند.", "success"); }, onError: () => toast.show("عملیات انجام نشد.", "error") });
  const items = query.data?.items ?? []; const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.limit ?? LIMIT)));
  return <><SectionTitle title="اعلان‌ها" description="یادآوری‌ها و تغییرات مربوط به حساب و رزروها." action={<Button variant="secondary" disabled={readAll.isPending} loading={readAll.isPending} onClick={() => readAll.mutate()}>خواندن همه</Button>} />
    {query.isLoading ? <p>در حال دریافت اعلان‌ها…</p> : query.isError ? <EmptyState title="دریافت اعلان‌ها ممکن نشد" description="اتصال سرور را بررسی کن." /> : !items.length ? <EmptyState title="اعلانی وجود ندارد" description="اعلان‌های جدید در این بخش نمایش داده می‌شوند." /> : <div className="space-y-3">{items.map(n => <Card key={n.id} className={n.is_read ? "opacity-75" : "border-emerald-100"}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><b>{n.title}</b>{!n.is_read && <Badge tone="green">جدید</Badge>}</div><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{n.body}</p><p className="mt-2 text-xs text-slate-400">{new Date(n.created_at).toLocaleString("fa-IR")}</p></div>{!n.is_read && <Button size="sm" variant="secondary" loading={readOne.isPending} onClick={() => readOne.mutate(n.id)}>خواندم</Button>}</div></Card>)}</div>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-8"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
  </>;
}

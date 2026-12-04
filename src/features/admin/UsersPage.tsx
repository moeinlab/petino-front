import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { UserRole } from "../../types";
import { Badge, Button, Card, EmptyState, Pagination, SectionTitle, Select } from "../../components/ui";
import { useToast } from "../../hooks/useToast";
const PAGE_LIMIT = 12;
const roleNames: Record<UserRole, string> = { pet_owner: "صاحب حیوان", center_admin: "مدیر مرکز", system_admin: "مدیر سیستم" };
export default function UsersPage() {
  const [page, setPage] = useState(1); const [role, setRole] = useState(""); const qc = useQueryClient(); const toast = useToast();
  const query = useQuery({ queryKey: ["admin-users", page, role], queryFn: async () => (await adminApi.users({ page, limit: PAGE_LIMIT, ...(role ? { role: role as UserRole } : {}) })).data });
  const toggle = useMutation({ mutationFn: (id: number) => adminApi.toggleUserActive(id), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.show("وضعیت حساب کاربر تغییر کرد.", "success"); }, onError: () => toast.show("تغییر وضعیت حساب انجام نشد.", "error") });
  const items = query.data?.items ?? []; const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.limit ?? PAGE_LIMIT)));
  return <><SectionTitle title="مدیریت کاربران" description="کاربران را بر اساس نقش فیلتر و وضعیت حساب را مدیریت کن." />
    <Card className="mb-5 max-w-sm"><Select label="فیلتر نقش کاربر" value={role} onChange={e => { setRole(e.target.value); setPage(1); }}><option value="">همه نقش‌ها</option><option value="pet_owner">صاحب حیوان</option><option value="center_admin">مدیر مرکز</option><option value="system_admin">مدیر سیستم</option></Select></Card>
    {query.isLoading ? <p>در حال دریافت…</p> : query.isError ? <EmptyState title="دریافت کاربران ممکن نشد" description="اتصال سرور را بررسی کن." /> : !items.length ? <EmptyState title="کاربری برای نمایش نیست" description="فیلتر انتخاب‌شده کاربری ندارد." /> : <Card><div className="divide-y divide-slate-100">{items.map(user => <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><b>{user.full_name}</b><p className="mt-1 text-xs text-slate-500">{user.email} · @{user.username}</p><p className="mt-1 text-xs text-slate-400">{roleNames[user.role]} · عضویت {new Date(user.created_at).toLocaleDateString("fa-IR")}</p></div><div className="flex items-center gap-3"><Badge tone={user.is_active ? "green" : "red"}>{user.is_active ? "فعال" : "غیرفعال"}</Badge><Button size="sm" variant={user.is_active ? "danger" : "secondary"} loading={toggle.isPending} onClick={() => { if (window.confirm(user.is_active ? "حساب این کاربر غیرفعال شود؟" : "حساب این کاربر فعال شود؟")) toggle.mutate(user.id); }}>{user.is_active ? "غیرفعال‌کردن" : "فعال‌کردن"}</Button></div></div>)}</div></Card>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-8"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
  </>;
}

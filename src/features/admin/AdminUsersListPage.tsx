import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { UserRole } from "../../types";
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, Pagination, SectionTitle, Select } from "../../components/ui";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../lib/formatters";

const LIMIT = 12;
const roleNames: Record<UserRole, string> = { pet_owner: "صاحب حیوان", center_admin: "مدیر مرکز", system_admin: "مدیر سیستم" };
export default function AdminUsersListPage() {
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [active, setActive] = useState("");
  const [search, setSearch] = useState("");
  const [pendingUser, setPendingUser] = useState<{ id: number; active: boolean; name: string } | null>(null);
  const [resetUser, setResetUser] = useState<{ id: number; name: string } | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const qc = useQueryClient(); const toast = useToast();
  const query = useQuery({ queryKey: ["admin-users", page, role, active, search], queryFn: async () => (await adminApi.users({ page, limit: LIMIT, ...(role ? { role: role as UserRole } : {}), ...(active ? { is_active: active === "true" } : {}), ...(search.trim() ? { search: search.trim() } : {}) })).data });
  const toggle = useMutation({ mutationFn: (id: number) => adminApi.toggleUserActive(id), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.show("وضعیت حساب کاربر تغییر کرد.", "success"); setPendingUser(null); }, onError: () => toast.show("تغییر وضعیت حساب انجام نشد.", "error") });
  const reset = useMutation({ mutationFn: () => adminApi.resetUserPassword(resetUser!.id, newPassword), onSuccess: () => { toast.show("رمز عبور کاربر تغییر کرد.", "success"); setResetUser(null); setNewPassword(""); }, onError: () => toast.show("تغییر رمز عبور انجام نشد.", "error") });
  const items = query.data?.items ?? []; const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.limit ?? LIMIT)));
  const filterChanged = () => setPage(1);
  return <>
    <SectionTitle title="مدیریت کاربران" description="جست‌وجو، ویرایش و مدیریت وضعیت حساب کاربران PETINO را انجام بده." action={<Link to="/dashboard/users/new"><Button>＋ افزودن کاربر</Button></Link>} />
    <Card className="mb-5"><div className="grid gap-3 md:grid-cols-3">
      <Input label="جست‌وجو" placeholder="نام، نام کاربری یا ایمیل" value={search} onChange={e => { setSearch(e.target.value); filterChanged(); }} />
      <Select label="نقش" value={role} onChange={e => { setRole(e.target.value); filterChanged(); }}><option value="">همه نقش‌ها</option><option value="pet_owner">صاحب حیوان</option><option value="center_admin">مدیر مرکز</option><option value="system_admin">مدیر سیستم</option></Select>
      <Select label="وضعیت حساب" value={active} onChange={e => { setActive(e.target.value); filterChanged(); }}><option value="">همه وضعیت‌ها</option><option value="true">فعال</option><option value="false">غیرفعال</option></Select>
    </div></Card>
    {query.isLoading ? <p className="py-10 text-center text-slate-500">در حال دریافت کاربران…</p> : query.isError ? <EmptyState title="دریافت کاربران ممکن نشد" description="اتصال سرور یا دسترسی مدیر سیستم را بررسی کن." /> : !items.length ? <EmptyState title="کاربری پیدا نشد" description="فیلترها را تغییر بده یا کاربر جدیدی ایجاد کن." /> : <Card><div className="divide-y divide-slate-100">{items.map(user => <div key={user.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><b className="text-slate-800">{user.full_name}</b><Badge tone={user.is_active ? "green" : "red"}>{user.is_active ? "فعال" : "غیرفعال"}</Badge></div><p className="mt-1 text-sm text-slate-500">@{user.username} · {user.email}</p><p className="mt-1 text-xs text-slate-400">{roleNames[user.role]}{user.phone ? ` · ${user.phone}` : ""} · عضویت {formatDate(user.created_at)}</p></div>
      <div className="flex flex-wrap items-center gap-2"><Button size="sm" variant="secondary" onClick={() => { setResetUser({ id: user.id, name: user.full_name }); setNewPassword(""); }}>تغییر رمز</Button><Link to={`/dashboard/users/${user.id}/edit`}><Button size="sm" variant="secondary">ویرایش</Button></Link><Button size="sm" variant={user.is_active ? "danger" : "secondary"} onClick={() => setPendingUser({ id: user.id, active: user.is_active, name: user.full_name })}>{user.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}</Button></div>
    </div>)}</div></Card>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-7"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
    <ConfirmDialog open={!!pendingUser} onClose={() => setPendingUser(null)} onConfirm={() => pendingUser && toggle.mutate(pendingUser.id)} title="تغییر وضعیت حساب">آیا از {pendingUser?.active ? "غیرفعال‌سازی" : "فعال‌سازی"} حساب «{pendingUser?.name}» مطمئن هستی؟</ConfirmDialog>
    {resetUser && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 className="mb-2 font-bold">تغییر رمز عبور</h2><p className="mb-4 text-sm text-slate-500">رمز جدید برای {resetUser.name}</p><Input label="رمز عبور جدید" type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /><div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setResetUser(null)}>انصراف</Button><Button disabled={newPassword.length < 8} loading={reset.isPending} onClick={() => reset.mutate()}>ثبت رمز جدید</Button></div></div></div>}
  </>;
}

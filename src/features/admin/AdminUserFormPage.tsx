import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { AdminUserCreate, AdminUserPatch, CenterType, UserRole } from "../../types";
import { Button, Card, Input, Select, SectionTitle } from "../../components/ui";
import { useToast } from "../../hooks/useToast";

export default function AdminUserFormPage() {
  const { id } = useParams(); const userId = id ? Number(id) : null; const nav = useNavigate(); const toast = useToast(); const qc = useQueryClient();
  const [form, setForm] = useState({ full_name: "", username: "", email: "", phone: "", role: "pet_owner" as UserRole, center_type: "" as "" | CenterType, password: "" });
  const user = useQuery({ queryKey: ["admin-user", userId], queryFn: async () => (await adminApi.getUser(userId!)).data, enabled: userId !== null });
  useEffect(() => { if (user.data) setForm(f => ({ ...f, full_name: user.data.full_name, username: user.data.username, email: user.data.email, phone: user.data.phone ?? "", role: user.data.role, center_type: user.data.center_type ?? "" })); }, [user.data]);
  const save = useMutation({ mutationFn: () => { if (userId) { const payload: AdminUserPatch = { full_name: form.full_name.trim(), username: form.username.trim(), email: form.email.trim(), phone: form.phone.trim() || null, role: form.role, center_type: form.role === "center_admin" ? (form.center_type || null) : null }; return adminApi.updateUser(userId, payload); } const payload: AdminUserCreate = { full_name: form.full_name.trim(), username: form.username.trim(), email: form.email.trim(), phone: form.phone.trim() || null, password: form.password, role: form.role, center_type: form.role === "center_admin" ? (form.center_type || null) : null }; return adminApi.createUser(payload); }, onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-users"] }); if (userId) await qc.invalidateQueries({ queryKey: ["admin-user", userId] }); toast.show(userId ? "اطلاعات کاربر ویرایش شد." : "کاربر جدید ایجاد شد.", "success"); nav("/dashboard/users"); }, onError: () => toast.show("ذخیره اطلاعات کاربر انجام نشد. ورودی‌ها را بررسی کن.", "error") });
  const reset = useMutation({ mutationFn: (password: string) => adminApi.resetUserPassword(userId!, password), onSuccess: () => { toast.show("رمز عبور تغییر کرد.", "success"); setForm(f => ({ ...f, password: "" })); }, onError: () => toast.show("تغییر رمز عبور انجام نشد.", "error") });
  const set = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));
  const submit = (e: FormEvent) => { e.preventDefault(); save.mutate(); };
  if (userId && user.isLoading) return <p className="py-10 text-center text-slate-500">در حال دریافت اطلاعات کاربر…</p>;
  if (userId && user.isError) return <Card><p className="text-rose-600">اطلاعات کاربر دریافت نشد.</p><Button className="mt-4" onClick={() => nav("/dashboard/users")}>بازگشت</Button></Card>;
  return <>
    <SectionTitle title={userId ? "ویرایش کاربر" : "ایجاد کاربر جدید"} description="اطلاعات حساب را مطابق نقش موردنظر ثبت کن." action={<Link to="/dashboard/users"><Button variant="ghost">بازگشت به کاربران</Button></Link>} />
    <Card className="max-w-3xl"><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Input label="نام و نام خانوادگی" required minLength={2} maxLength={100} value={form.full_name} onChange={e => set("full_name", e.target.value)} />
      <Input label="نام کاربری" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_]+" value={form.username} onChange={e => set("username", e.target.value)} hint="فقط حروف انگلیسی، عدد و _" />
      <Input label="ایمیل" type="email" required value={form.email} onChange={e => set("email", e.target.value)} />
      <Input label="شماره تماس" type="tel" maxLength={20} value={form.phone} onChange={e => set("phone", e.target.value)} />
      <Select label="نقش کاربر" value={form.role} onChange={e => { set("role", e.target.value); if (e.target.value !== "center_admin") set("center_type", ""); }}><option value="pet_owner">صاحب حیوان</option><option value="center_admin">مدیر مرکز</option><option value="system_admin">مدیر سیستم</option></Select>
      {form.role === "center_admin" && <Select label="نوع مرکز" value={form.center_type} onChange={e => set("center_type", e.target.value)}><option value="">انتخاب نوع مرکز</option><option value="vet">دامپزشکی</option><option value="grooming">آرایش و پیرایش</option><option value="boarding">اقامت</option><option value="daycare">نگهداری روزانه</option></Select>}
      {!userId && <div className="sm:col-span-2"><Input label="رمز عبور اولیه" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={e => set("password", e.target.value)} hint="حداقل ۸ کاراکتر" /></div>}
      <div className="flex flex-wrap gap-2 sm:col-span-2"><Button type="submit" loading={save.isPending}>{userId ? "ذخیره تغییرات" : "ایجاد کاربر"}</Button><Button type="button" variant="ghost" onClick={() => nav(-1)}>انصراف</Button></div>
    </form></Card>
    {userId && <Card className="mt-5 max-w-3xl"><h2 className="mb-1 font-bold">تنظیم رمز عبور جدید</h2><p className="mb-4 text-sm text-slate-500">رمز عبور از طریق endpoint مستقل تغییر می‌کند و جزو اطلاعات ویرایش پروفایل نیست.</p><form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={e => { e.preventDefault(); if (form.password.length >= 8) reset.mutate(form.password); }}><div className="flex-1"><Input label="رمز عبور جدید" type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={e => set("password", e.target.value)} /></div><Button type="submit" disabled={form.password.length < 8} loading={reset.isPending}>تغییر رمز</Button></form></Card>}
  </>;
}

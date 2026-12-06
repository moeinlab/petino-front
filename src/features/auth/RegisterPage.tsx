import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Input, Card, Select } from "../../components/ui";
import { authApi } from "../../api/auth";
import type { CenterType, RegisterRequest } from "../../types";
import { useToast } from "../../hooks/useToast";

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterRequest>({
    full_name: "", username: "", email: "", password: "", role: "pet_owner",
  });
  const [centerType, setCenterType] = useState<CenterType>("vet");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const nav = useNavigate();
  const change = (key: keyof RegisterRequest, value: string) =>
    setForm((current) => ({ ...current, [key]: value }) as RegisterRequest);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload: RegisterRequest = form.role === "center_admin"
        ? { ...form, role: "center_admin", center_type: centerType }
        : { ...form, role: "pet_owner", center_type: undefined };
      await authApi.register(payload);
      toast.show("ثبت‌نام انجام شد. اکنون وارد حساب شوید.", "success");
      nav("/login");
    } catch {
      toast.show("ثبت‌نام انجام نشد؛ اطلاعات و اتصال سرور را بررسی کنید.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-lg p-8">
        <h1 className="text-2xl font-extrabold">ساخت حساب کاربری</h1>
        <p className="mb-7 mt-2 text-sm text-slate-500">به خانواده پتینو خوش اومدی 🐾</p>
        <form onSubmit={submit} className="space-y-4">
          <Input label="نام و نام خانوادگی" value={form.full_name} onChange={(e) => change("full_name", e.target.value)} required minLength={2} />
          <Input label="نام کاربری" value={form.username} onChange={(e) => change("username", e.target.value)} required minLength={3} />
          <Input label="ایمیل" type="email" value={form.email} onChange={(e) => change("email", e.target.value)} required />
          <Input label="رمز عبور" type="password" value={form.password} onChange={(e) => change("password", e.target.value)} required minLength={8} />
          <Select label="نوع حساب" value={form.role} onChange={(e) => change("role", e.target.value)}>
            <option value="pet_owner">صاحب حیوان خانگی</option>
            <option value="center_admin">مدیر مرکز خدماتی</option>
          </Select>
          {form.role === "center_admin" && (
            <Select label="نوع مرکز" value={centerType} onChange={(e) => setCenterType(e.target.value as CenterType)}>
              <option value="vet">دامپزشکی</option>
              <option value="grooming">آرایشگاه حیوانات</option>
              <option value="boarding">اقامت حیوانات</option>
              <option value="daycare">نگهداری روزانه</option>
            </Select>
          )}
          <Button loading={busy} type="submit" className="w-full">ایجاد حساب</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">قبلاً ثبت‌نام کردی؟ <Link to="/login" className="font-bold text-emerald-700">وارد شو</Link></p>
      </Card>
    </div>
  );
}

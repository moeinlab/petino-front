import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Input, Card } from "../../components/ui";
import { useAuth } from "./AuthContext";
import { useToast } from "../../hooks/useToast";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login({ identifier, password });
      nav((loc.state as { from?: string })?.from || "/dashboard");
    } catch {
      toast.show("ورود انجام نشد؛ اطلاعات یا اتصال سرور را بررسی کنید.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page grid min-h-[70vh] items-center gap-10 py-12 md:grid-cols-2">
      <div className="hidden md:block">
        <div className="mb-4 inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">خوش برگشتی!</div>
        <h1 className="max-w-lg text-4xl font-black leading-[1.5] text-slate-900">مراقبت از دوست کوچولوت، از همین‌جا شروع می‌شه.</h1>
        <p className="mt-4 max-w-md leading-8 text-slate-500">وارد حساب کاربری‌ات شو و خدمات مورد نیاز پتت رو راحت‌تر پیدا و رزرو کن.</p>
        <div className="mt-8 text-8xl">🐶 🐱</div>
      </div>
      <Card className="mx-auto w-full max-w-md p-8">
        <h2 className="text-2xl font-extrabold">ورود به پتینو</h2>
        <p className="mb-7 mt-2 text-sm text-slate-500">نام کاربری یا ایمیل و رمز عبور خودت رو وارد کن.</p>
        <form onSubmit={submit} className="space-y-4">
          <Input label="نام کاربری یا ایمیل" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required placeholder="نام کاربری یا name@example.com" />
          <Input label="رمز عبور" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button loading={busy} className="w-full" type="submit">ورود به حساب</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">حساب کاربری نداری؟ <Link className="font-bold text-emerald-700" to="/register">ثبت‌نام کن</Link></p>
      </Card>
    </div>
  );
}

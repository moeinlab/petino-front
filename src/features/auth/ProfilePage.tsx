import { useEffect, useState } from "react";
import { Button, Card, Input, SectionTitle } from "../../components/ui";
import { useAuth } from "./AuthContext";
import { authApi } from "../../api/auth";
import { useToast } from "../../hooks/useToast";
import { getMediaUrl } from "../../lib/center-images";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.full_name || "");
  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setName(user?.full_name || "");
    setUsername(user?.username || "");
    setEmail(user?.email || "");
    setPhone(user?.phone || "");
  }, [user]);
  const save = async () => {
    setSaving(true);
    try {
      await authApi.updateMe({
        full_name: name.trim(),
        username: username.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
      });
    } catch {
      toast.show("ذخیره اطلاعات حساب انجام نشد.", "error");
      setSaving(false);
      return;
    }
    if (photo) {
      try {
        await authApi.uploadPhoto(photo);
        setPhoto(null);
      } catch {
        await refreshUser();
        toast.show("اطلاعات حساب ذخیره شد، اما آپلود تصویر انجام نشد.", "error");
        setSaving(false);
        return;
      }
    }
    await refreshUser();
    toast.show("پروفایل به‌روزرسانی شد.", "success");
    setSaving(false);
  };
  const removePhoto = async () => {
    try { await authApi.deletePhoto(); await refreshUser(); toast.show("تصویر پروفایل حذف شد.", "success"); }
    catch { toast.show("حذف تصویر پروفایل انجام نشد.", "error"); }
  };
  const password = async () => {
    try { await authApi.changePassword({ old_password: current, new_password: next }); setCurrent(""); setNext(""); toast.show("رمز عبور تغییر کرد.", "success"); }
    catch { toast.show("تغییر رمز عبور انجام نشد.", "error"); }
  };
  const imageUrl = getMediaUrl(user?.photo_url);
  return <>
    <SectionTitle title="پروفایل من" description="اطلاعات حساب کاربری و تصویر پروفایل خودت رو مدیریت کن." />
    <div className="grid gap-5 lg:grid-cols-2">
      <Card><h2 className="mb-5 font-bold">اطلاعات شخصی</h2><div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 overflow-hidden rounded-full bg-emerald-50">
            {photo ? <img src={URL.createObjectURL(photo)} alt="پیش‌نمایش تصویر" className="h-full w-full object-cover" /> : imageUrl ? <img src={imageUrl} alt={user?.full_name || "تصویر پروفایل"} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-emerald-800">{user?.full_name?.[0] || "پ"}</div>}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <label className="block text-xs font-semibold text-slate-600">تصویر پروفایل (JPG، PNG یا WebP؛ حداکثر ۵ مگابایت)</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setPhoto(event.target.files?.[0] ?? null)} className="block w-full text-xs text-slate-600" />
            {photo && <button type="button" onClick={() => setPhoto(null)} className="text-xs text-slate-500 underline">لغو انتخاب</button>}
            {!photo && user?.photo_url && <button type="button" onClick={removePhoto} className="text-xs text-rose-600">حذف تصویر فعلی</button>}
          </div>
        </div>
        <Input label="نام و نام خانوادگی" value={name} onChange={event => setName(event.target.value)} />
        <Input label="نام کاربری" value={username} onChange={event => setUsername(event.target.value)} />
        <Input label="شماره تماس" type="tel" required={user?.role === "center_admin"} value={phone} onChange={event => setPhone(event.target.value)} />{user?.role === "center_admin" && <p className="text-xs text-slate-500">برای ارسال مرکز به بررسی، ثبت شماره تماس در پروفایل الزامی است.</p>}
        <Input label="ایمیل" type="email" value={email} onChange={event => setEmail(event.target.value)} />
        <Button onClick={save} loading={saving}>ذخیره تغییرات</Button>
      </div></Card>
      <Card><h2 className="mb-5 font-bold">تغییر رمز عبور</h2><div className="space-y-4">
        <Input label="رمز عبور فعلی" type="password" value={current} onChange={event => setCurrent(event.target.value)} />
        <Input label="رمز عبور جدید" type="password" minLength={8} value={next} onChange={event => setNext(event.target.value)} />
        <Button variant="secondary" onClick={password} disabled={!current || next.length < 8}>تغییر رمز</Button>
      </div></Card>
    </div>
  </>;
}
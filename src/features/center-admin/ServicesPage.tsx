import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import type { CenterAdminService, CreateServiceRequest, PaymentMethod } from "../../types";
import { Button, Card, EmptyState, Input, Modal, SectionTitle, Textarea, Checkbox } from "../../components/ui";
import { formatPrice } from "../../lib/formatters";
import { useToast } from "../../hooks/useToast";
import { getMediaUrl } from "../../lib/center-images";

const blank: CreateServiceRequest = { name: "", description: "", price: 0, duration_minutes: 30, capacity_per_slot: 1, daily_capacity: null, payment_methods: ["online", "in_person"], acceptance_conditions: "" };
export default function ServicesPage() {
  const qc = useQueryClient(); const toast = useToast(); const [open, setOpen] = useState(false); const [editing, setEditing] = useState<CenterAdminService | null>(null); const [form, setForm] = useState<CreateServiceRequest>(blank); const [photoFiles, setPhotoFiles] = useState<Record<number, File | null>>({}); const [uploadingPhotoId, setUploadingPhotoId] = useState<number | null>(null); const [removingPhotoId, setRemovingPhotoId] = useState<number | null>(null);
  const centerQuery = useQuery({ queryKey: ["center-admin-center"], queryFn: async () => (await centerAdminApi.center()).data });
  const isBoarding = centerQuery.data?.type === "boarding";
  const query = useQuery({ queryKey: ["center-services-admin"], queryFn: async () => (await centerAdminApi.services()).data }); const items = query.data?.items ?? [];
  const save = useMutation({
  mutationFn: () => {
    const {
      duration_minutes,
      capacity_per_slot,
      ...boardingPayload
    } = form;
    const { daily_capacity: _dailyCapacity, ...slotPayload } = form;

    const payload = isBoarding ? boardingPayload : slotPayload;

    return editing
      ? centerAdminApi.updateService(editing.id, payload)
      : centerAdminApi.createService(payload);
  },
  onSuccess: async () => {
    await qc.invalidateQueries({ queryKey: ["center-services-admin"] });
    setOpen(false);
    toast.show(editing ? "خدمت ویرایش شد." : "خدمت جدید ثبت شد.", "success");
  },
  onError: () => toast.show("ذخیره خدمت انجام نشد.", "error"),
});
  const uploadServicePhoto = async (serviceId: number) => {
    const file = photoFiles[serviceId];
    if (!file) return;
    setUploadingPhotoId(serviceId);
    try {
      await centerAdminApi.uploadServicePhoto(serviceId, file);
      setPhotoFiles(current => ({ ...current, [serviceId]: null }));
      await qc.invalidateQueries({ queryKey: ["center-services-admin"] });
      toast.show("تصویر خدمت با موفقیت به‌روزرسانی شد.", "success");
    } catch {
      toast.show("بارگذاری تصویر خدمت انجام نشد.", "error");
    } finally {
      setUploadingPhotoId(null);
    }
  };
  const removeServicePhoto = async (serviceId: number) => {
    if (!window.confirm("تصویر این خدمت حذف شود؟")) return;
    setRemovingPhotoId(serviceId);
    try {
      await centerAdminApi.deleteServicePhoto(serviceId);
      await qc.invalidateQueries({ queryKey: ["center-services-admin"] });
      toast.show("تصویر خدمت حذف شد.", "success");
    } catch {
      toast.show("حذف تصویر خدمت انجام نشد.", "error");
    } finally {
      setRemovingPhotoId(null);
    }
  };
  const remove = async (id: number) => { if (!window.confirm("از حذف این خدمت مطمئنی؟")) return; try { await centerAdminApi.deleteService(id); await qc.invalidateQueries({ queryKey: ["center-services-admin"] }); toast.show("خدمت حذف شد.", "success"); } catch { toast.show("حذف خدمت انجام نشد.", "error"); } };
  const startEdit = (service: CenterAdminService) => { setEditing(service); setForm({ name: service.name, description: service.description, price: service.price, duration_minutes: service.duration_minutes, capacity_per_slot: service.capacity_per_slot, daily_capacity: service.daily_capacity, payment_methods: service.payment_methods, acceptance_conditions: service.acceptance_conditions }); setOpen(true); };
  const startCreate = () => { setEditing(null); setForm(blank); setOpen(true); };
  const set = (key: keyof CreateServiceRequest, value: string | number) => setForm(s => ({ ...s, [key]: value }));
  const toggleMethod = (method: PaymentMethod, checked: boolean) => setForm(s => ({ ...s, payment_methods: checked ? [...s.payment_methods, method] : s.payment_methods.filter(x => x !== method) }));
  if (centerQuery.isLoading) return <p>در حال دریافت اطلاعات مرکز…</p>;
  if (centerQuery.isError || !centerQuery.data) return <EmptyState title="دریافت اطلاعات مرکز ممکن نشد" description="برای تشخیص نوع مرکز، اتصال سرور را بررسی کن." />;
  return <><SectionTitle title="خدمات مرکز" description={isBoarding ? "خدمات اقامت، قیمت روزانه و حداکثر ظرفیت را مدیریت کن." : "خدمات قابل رزرو، قیمت، مدت و ظرفیت هر نوبت را مدیریت کن."} action={<Button onClick={startCreate}>＋ افزودن خدمت</Button>} />
    {query.isLoading ? <p>در حال بارگذاری…</p> : query.isError ? <EmptyState title="دریافت خدمات ممکن نشد" description="اتصال سرور را بررسی کن." /> : !items.length ? <EmptyState title="خدمتی ثبت نشده" description="برای شروع، اولین خدمت مرکز را اضافه کن." /> : <div className="grid gap-4 md:grid-cols-2">{items.map(service => <Card key={service.id}>
      {service.photo_url ? <img src={getMediaUrl(service.photo_url)} alt={`تصویر ${service.name}`} className="mb-4 h-40 w-full rounded-xl object-cover" /> : <div className="mb-4 flex h-28 items-center justify-center rounded-xl bg-[#f3f6ef] text-sm text-slate-400">هنوز تصویری برای این خدمت ثبت نشده</div>}
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3">
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingPhotoId === service.id || removingPhotoId === service.id} onChange={e => setPhotoFiles(current => ({ ...current, [service.id]: e.target.files?.[0] ?? null }))} className="min-w-0 flex-1 text-xs file:ml-2 file:rounded-lg file:border-0 file:bg-[#edf3e9] file:px-2 file:py-1.5 file:font-semibold file:text-[#456747]" />
        <Button size="sm" disabled={!photoFiles[service.id] || uploadingPhotoId === service.id || removingPhotoId === service.id} loading={uploadingPhotoId === service.id} onClick={() => uploadServicePhoto(service.id)}>ثبت تصویر</Button>
        {service.photo_url && <Button size="sm" variant="danger" disabled={removingPhotoId === service.id || uploadingPhotoId === service.id} loading={removingPhotoId === service.id} onClick={() => removeServicePhoto(service.id)}>حذف تصویر</Button>}
      </div>
      <div className="flex items-start justify-between gap-3"><h3 className="font-bold">{service.name}</h3><span className="text-xs text-slate-400">#{service.id}</span></div><p className="mt-2 text-sm leading-6 text-slate-500">{service.description || "بدون توضیحات"}</p><div className="mt-4 grid grid-cols-2 gap-3 text-sm">{isBoarding ? <div><span className="text-slate-400">حداکثر ظرفیت</span><p className="font-semibold">{service.daily_capacity ?? "—"}</p></div> : <><div><span className="text-slate-400">مدت</span><p className="font-semibold">{service.duration_minutes ?? "—"} دقیقه</p></div><div><span className="text-slate-400">ظرفیت هر نوبت</span><p className="font-semibold">{service.capacity_per_slot ?? "—"} نفر</p></div></>}</div><p className="mt-3 font-bold text-emerald-700">{formatPrice(service.price)}{isBoarding ? " / روز" : ""}</p><p className="mt-2 text-xs text-slate-500">روش پرداخت: {service.payment_methods.map(m => m === "online" ? "آنلاین" : "حضوری").join("، ")}</p><div className="mt-4 flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => startEdit(service)}>ویرایش</Button><Button size="sm" variant="danger" onClick={() => remove(service.id)}>حذف</Button></div></Card>)}</div>}
    <Modal open={open} onClose={() => setOpen(false)} title={editing ? "ویرایش خدمت" : "افزودن خدمت جدید"}><form className="space-y-3" onSubmit={e => { e.preventDefault(); save.mutate(); }}><Input label="نام خدمت" required value={form.name} onChange={e => set("name", e.target.value)} /><Textarea label="توضیحات" rows={2} value={form.description} onChange={e => set("description", e.target.value)} /><div className="grid grid-cols-2 gap-3"><Input label={isBoarding ? "قیمت روزانه (تومان)" : "قیمت (تومان)"} type="number" min="0.01" step="0.01" required value={form.price} onChange={e => set("price", Number(e.target.value))} />{isBoarding ? <Input label="حداکثر ظرفیت" type="number" min="1" step="1" required value={form.daily_capacity ?? ""} onChange={e => setForm(s => ({ ...s, daily_capacity: e.target.value ? Number(e.target.value) : null }))} /> : <><Input label="مدت (دقیقه)" type="number" min="15" max="480" step="15" required value={form.duration_minutes ?? ""} onChange={e => set("duration_minutes", Number(e.target.value))} /><Input label="ظرفیت هر نوبت" type="number" min="1" max="10" step="1" value={form.capacity_per_slot ?? ""} onChange={e => setForm(s => ({ ...s, capacity_per_slot: e.target.value ? Number(e.target.value) : null }))} /></>}</div><Textarea label="شرایط پذیرش" rows={2} value={form.acceptance_conditions} onChange={e => set("acceptance_conditions", e.target.value)} /><div className="flex flex-wrap gap-4"><Checkbox label="پرداخت آنلاین" checked={form.payment_methods.includes("online")} onChange={e => toggleMethod("online", e.target.checked)} /><Checkbox label="پرداخت حضوری" checked={form.payment_methods.includes("in_person")} onChange={e => toggleMethod("in_person", e.target.checked)} /></div><div className="flex justify-end gap-2 pt-2"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>انصراف</Button><Button type="submit" loading={save.isPending} disabled={!form.payment_methods.length}>ذخیره</Button></div></form></Modal>
  </>;
}

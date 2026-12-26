import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { AdminServiceCreate, AdminServicePatch, PaymentMethod } from "../../types";
import { Button, Card, EmptyState, Input, SectionTitle, Select, Textarea, Checkbox } from "../../components/ui";
import { useToast } from "../../hooks/useToast";

const empty: AdminServiceCreate = { center_id: 0, name: "", description: "", price: 0, duration_minutes: 30, capacity_per_slot: 1, daily_capacity: null, payment_methods: ["online", "in_person"], acceptance_conditions: "" };
export default function AdminServiceFormPage() {
  const { id } = useParams(); const editing = Boolean(id); const navigate = useNavigate(); const toast = useToast(); const qc = useQueryClient(); const [form, setForm] = useState<AdminServiceCreate>(empty);
  const centersQuery = useQuery({ queryKey: ["admin-service-centers"], queryFn: async () => (await adminApi.centers({ page: 1, limit: 100 })).data.items });
  const serviceQuery = useQuery({ queryKey: ["admin-service", id], queryFn: async () => (await adminApi.getService(Number(id))).data, enabled: editing });
  useEffect(() => { if (serviceQuery.data) { const s = serviceQuery.data; setForm({ center_id: s.center_id, name: s.name, description: s.description, price: s.price, duration_minutes: s.duration_minutes, capacity_per_slot: s.capacity_per_slot, daily_capacity: s.daily_capacity, payment_methods: s.payment_methods, acceptance_conditions: s.acceptance_conditions }); } }, [serviceQuery.data]);
  const selectedCenterType = centersQuery.data?.find((center) => center.id === form.center_id)?.type
    ?? (serviceQuery.data?.center as { type?: string } | undefined)?.type;
  const isBoarding = selectedCenterType === "boarding";
  const save = useMutation({
    mutationFn: () => {
      const payload = isBoarding
        ? { ...form, duration_minutes: undefined, capacity_per_slot: undefined }
        : { ...form, daily_capacity: undefined };
      return editing
        ? adminApi.updateService(Number(id), payload as AdminServicePatch)
        : adminApi.createService(payload);
    },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-services"] }); toast.show("اطلاعات خدمت ذخیره شد.", "success"); navigate("/dashboard/services"); },
    onError: () => toast.show("ذخیره خدمت انجام نشد.", "error"),
  });
  const set = (key: keyof AdminServiceCreate, value: string | number) => setForm(s => ({ ...s, [key]: value }));
  const method = (m: PaymentMethod, checked: boolean) => setForm(s => ({ ...s, payment_methods: checked ? [...s.payment_methods.filter(x => x !== m), m] : s.payment_methods.filter(x => x !== m) }));
  if (editing && serviceQuery.isLoading) return <p>در حال دریافت اطلاعات خدمت…</p>;
  if (editing && serviceQuery.isError) return <EmptyState title="خدمت پیدا نشد" description="دریافت اطلاعات خدمت ممکن نشد." />;
  return <><SectionTitle title={editing ? "ویرایش خدمت" : "افزودن خدمت"} description="اطلاعات خدمت را وارد کن." /><Card className="max-w-3xl"><form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
    {!editing && <Select label="مرکز" required value={form.center_id || ""} onChange={e => set("center_id", Number(e.target.value))}><option value="">انتخاب مرکز</option>{(centersQuery.data ?? []).map(c => <option key={c.id} value={c.id}>{c.name} · {c.city}</option>)}</Select>}
    <div className="grid gap-4 md:grid-cols-2"><Input label="نام خدمت" required value={form.name} onChange={e => set("name", e.target.value)} /><Input label="قیمت (تومان)" type="number" min="1" required value={form.price} onChange={e => set("price", Number(e.target.value))} />{isBoarding ? <Input label="حداکثر ظرفیت روزانه" type="number" min="1" required value={form.daily_capacity ?? ""} onChange={e => setForm(s => ({ ...s, daily_capacity: e.target.value ? Number(e.target.value) : null }))} /> : <><Input label="مدت (دقیقه)" type="number" min="15" max="480" required value={form.duration_minutes ?? ""} onChange={e => set("duration_minutes", Number(e.target.value))} /><Input label="ظرفیت هر نوبت" type="number" min="1" max="10" value={form.capacity_per_slot ?? ""} onChange={e => setForm(s => ({ ...s, capacity_per_slot: e.target.value ? Number(e.target.value) : null }))} /></>}</div>
    <Textarea label="توضیحات" rows={3} value={form.description} onChange={e => set("description", e.target.value)} /><Textarea label="شرایط پذیرش" rows={3} value={form.acceptance_conditions} onChange={e => set("acceptance_conditions", e.target.value)} />
    <div className="flex flex-wrap gap-5"><Checkbox label="پرداخت آنلاین" checked={form.payment_methods.includes("online")} onChange={e => method("online", e.target.checked)} /><Checkbox label="پرداخت حضوری" checked={form.payment_methods.includes("in_person")} onChange={e => method("in_person", e.target.checked)} /></div>
    <div className="flex justify-end gap-2"><Link to="/dashboard/services"><Button type="button" variant="ghost">بازگشت</Button></Link><Button type="submit" loading={save.isPending} disabled={!editing && !form.center_id || form.payment_methods.length === 0}>ذخیره</Button></div>
  </form></Card></>;
}

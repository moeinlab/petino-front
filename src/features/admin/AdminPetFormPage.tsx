import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { AdminPetCreate, AdminPetPatch, PetGender, PetSpecies } from "../../types";
import { Button, Card, Input, Select, SectionTitle, Textarea } from "../../components/ui";
import { JalaliDatePicker } from "../../components/ui/JalaliDatePicker";
import { useToast } from "../../hooks/useToast";

export default function AdminPetFormPage() {
  const { id } = useParams(); const petId = id ? Number(id) : null; const nav = useNavigate(); const toast = useToast(); const qc = useQueryClient();
  const [form, setForm] = useState({ owner_id: "", name: "", species: "dog" as PetSpecies, gender: "male" as PetGender, breed: "", birth_date: "", weight_kg: "", photo_url: "", notes: "" });
  const pet = useQuery({ queryKey: ["admin-pet", petId], queryFn: async () => (await adminApi.getPet(petId!)).data, enabled: petId !== null });
  const owners = useQuery({ queryKey: ["admin-pet-owners"], queryFn: async () => (await adminApi.users({ role: "pet_owner", is_active: true, page: 1, limit: 100 })).data.items });
  useEffect(() => { if (pet.data) setForm(f => ({ ...f, name: pet.data.name, species: pet.data.species, gender: pet.data.gender, breed: pet.data.breed ?? "", birth_date: pet.data.birth_date ?? "", weight_kg: pet.data.weight_kg?.toString() ?? "", photo_url: pet.data.photo_url ?? "", notes: pet.data.notes ?? "" })); }, [pet.data]);
  const save = useMutation({ mutationFn: () => { const common = { name: form.name.trim(), species: form.species, gender: form.gender, breed: form.breed.trim() || null, birth_date: form.birth_date || null, weight_kg: form.weight_kg ? Number(form.weight_kg) : null, photo_url: form.photo_url.trim() || null, notes: form.notes.trim() || null }; if (petId) return adminApi.updatePet(petId, common as AdminPetPatch); const payload: AdminPetCreate = { ...common, owner_id: Number(form.owner_id) }; return adminApi.createPet(payload); }, onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-pets"] }); if (petId) await qc.invalidateQueries({ queryKey: ["admin-pet", petId] }); toast.show(petId ? "اطلاعات حیوان ویرایش شد." : "حیوان جدید ثبت شد.", "success"); nav("/dashboard/pets"); }, onError: () => toast.show("ذخیره اطلاعات حیوان انجام نشد. ورودی‌ها را بررسی کن.", "error") });
  const set = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));
  const submit = (e: FormEvent) => { e.preventDefault(); save.mutate(); };
  if (petId && pet.isLoading) return <p className="py-10 text-center text-slate-500">در حال دریافت اطلاعات حیوان…</p>;
  if (petId && pet.isError) return <Card><p className="text-rose-600">اطلاعات حیوان دریافت نشد.</p><Button className="mt-4" onClick={() => nav("/dashboard/pets")}>بازگشت</Button></Card>;
  return <>
    <SectionTitle title={petId ? "ویرایش اطلاعات حیوان" : "ثبت حیوان جدید"} description="اطلاعات حیوان را وارد کن. فیلدهای اختیاری را می‌توانی خالی بگذاری." action={<Link to="/dashboard/pets"><Button variant="ghost">بازگشت به حیوانات</Button></Link>} />
    <Card className="max-w-3xl"><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {!petId && <div className="sm:col-span-2"><Select label="صاحب حیوان" required value={form.owner_id} onChange={e => set("owner_id", e.target.value)}><option value="">انتخاب صاحب حیوان</option>{(owners.data ?? []).map(owner => <option key={owner.id} value={owner.id}>{owner.full_name} — {owner.email} (#{owner.id})</option>)}</Select>{owners.isLoading && <p className="mt-1 text-xs text-slate-400">در حال دریافت فهرست صاحبان حیوان…</p>}{owners.isError && <p className="mt-1 text-xs text-rose-600">دریافت فهرست صاحبان حیوان ممکن نشد.</p>}</div>}
      {petId && <div className="sm:col-span-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">مالک حیوان: <b>{pet.data?.owner.full_name}</b> (#{pet.data?.owner.id}) — طبق API امکان تغییر مالک در ویرایش وجود ندارد.</div>}
      <Input label="نام حیوان" required minLength={1} maxLength={50} value={form.name} onChange={e => set("name", e.target.value)} />
      <Select label="گونه" value={form.species} onChange={e => set("species", e.target.value)}><option value="dog">سگ</option><option value="cat">گربه</option><option value="bird">پرنده</option><option value="rabbit">خرگوش</option><option value="other">سایر</option></Select>
      <Select label="جنسیت" value={form.gender} onChange={e => set("gender", e.target.value)}><option value="male">نر</option><option value="female">ماده</option></Select>
      <Input label="نژاد" maxLength={100} value={form.breed} onChange={e => set("breed", e.target.value)} />
      <JalaliDatePicker label="تاریخ تولد" value={form.birth_date} onChange={value => set("birth_date", value)} />
      <Input label="وزن (کیلوگرم)" type="number" min="0.01" max="199.99" step="0.01" value={form.weight_kg} onChange={e => set("weight_kg", e.target.value)} />
      <div className="sm:col-span-2"><Input label="آدرس تصویر (اختیاری)" type="url" maxLength={500} value={form.photo_url} onChange={e => set("photo_url", e.target.value)} /></div>
      <div className="sm:col-span-2"><Textarea label="توضیحات" rows={4} value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
      <div className="flex flex-wrap gap-2 sm:col-span-2"><Button type="submit" loading={save.isPending} disabled={!petId && (!form.owner_id || owners.isError)}>{petId ? "ذخیره تغییرات" : "ثبت حیوان"}</Button><Button type="button" variant="ghost" onClick={() => nav(-1)}>انصراف</Button></div>
    </form></Card>
  </>;
}

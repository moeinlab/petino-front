import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { petsApi } from "../../api/pets";
import type { PetGender, PetRequest, PetSpecies } from "../../types";
import { Button, Card, Input, Select, Textarea, Skeleton } from "../../components/ui";
import { JalaliDatePicker } from "../../components/ui/JalaliDatePicker";
import { useToast } from "../../hooks/useToast";
import { getMediaUrl } from "../../lib/center-images";

const speciesOptions: { value: PetSpecies; label: string; emoji: string; description: string }[] = [
  { value: "dog", label: "سگ", emoji: "🐶", description: "دوست وفادار" },
  { value: "cat", label: "گربه", emoji: "🐱", description: "همراه کنجکاو" },
  { value: "bird", label: "پرنده", emoji: "🐦", description: "همراه خوش‌آواز" },
  { value: "rabbit", label: "خرگوش", emoji: "🐰", description: "دوست بازیگوش" },
  { value: "other", label: "سایر", emoji: "🐾", description: "حیوان خانگی دیگر" },
];

export default function PetFormPage() {
  const { id } = useParams();
  const petId = id ? Number(id) : null;
  const nav = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    name: "",
    species: "dog" as PetSpecies,
    breed: "",
    gender: "male" as PetGender,
    birth_date: "",
    weight_kg: "",
    notes: "",
  });

  const pet = useQuery({
    queryKey: ["pet", petId],
    queryFn: async () => (await petsApi.get(petId!)).data,
    enabled: petId !== null,
  });

  useEffect(() => {
    if (pet.data) {
      setForm({
        name: pet.data.name,
        species: pet.data.species,
        breed: pet.data.breed || "",
        gender: pet.data.gender,
        birth_date: pet.data.birth_date || "",
        weight_kg: pet.data.weight_kg?.toString() || "",
        notes: pet.data.notes || "",
      });
    }
  }, [pet.data]);

  const save = useMutation({
    mutationFn: async (payload: PetRequest) => {
      const response = petId ? await petsApi.update(petId, payload) : await petsApi.create(payload);
      return response.data;
    },
    onSuccess: async (savedPet) => {
      let photoSaved = true;
      if (photoFile) {
        try {
          await petsApi.uploadPhoto(savedPet.id, photoFile);
        } catch {
          photoSaved = false;
        }
      }
      await qc.invalidateQueries({ queryKey: ["pets"] });
      await qc.invalidateQueries({ queryKey: ["pet", savedPet.id] });
      toast.show(
        photoSaved
          ? (petId ? "اطلاعات حیوان ویرایش شد." : "اطلاعات حیوان ثبت شد.")
          : "اطلاعات حیوان ذخیره شد، اما آپلود تصویر انجام نشد.",
        photoSaved ? "success" : "error",
      );
      nav("/dashboard/pets");
    },
    onError: () => toast.show("ذخیره اطلاعات انجام نشد.", "error"),
  });

  const set = (key: string, value: string) => setForm(current => ({ ...current, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const weight = form.weight_kg.trim() ? Number(form.weight_kg) : undefined;
    if (weight !== undefined && (!Number.isFinite(weight) || weight <= 0 || weight > 199.9)) {
      toast.show("وزن باید عددی بین ۰٫۱ تا ۱۹۹٫۹ کیلوگرم باشد.", "error");
      return;
    }
    const payload: PetRequest = {
      name: form.name.trim(),
      species: form.species,
      gender: form.gender,
      ...(form.breed.trim() ? { breed: form.breed.trim() } : {}),
      ...(form.birth_date ? { birth_date: form.birth_date } : {}),
      ...(weight !== undefined ? { weight_kg: weight } : {}),
      ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
    };
    save.mutate(payload);
  };

  if (petId && pet.isLoading) {
    return <Card><Skeleton className="h-8 w-1/3" /><Skeleton className="mt-5 h-12" /><Skeleton className="mt-3 h-12" /><Skeleton className="mt-3 h-24" /></Card>;
  }
  if (petId && pet.isError) {
    return <Card><p className="text-rose-600">اطلاعات حیوان دریافت نشد.</p><Button className="mt-4" onClick={() => nav("/dashboard/pets")}>بازگشت به حیوانات من</Button></Card>;
  }

  const selectedSpecies = speciesOptions.find(option => option.value === form.species)!;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link to="/dashboard/pets" className="text-xs font-bold text-emerald-700 hover:text-emerald-900">← بازگشت به حیوانات من</Link>
        <p className="section-kicker mt-5">{petId ? "به‌روزرسانی پروفایل" : "عضو جدید خانواده"}</p>
        <h1 className="mt-2 text-2xl font-black text-[#294331] sm:text-3xl">{petId ? "ویرایش اطلاعات حیوان" : "افزودن حیوان جدید"}</h1>
        <p className="mt-2 text-sm leading-7 text-slate-500">چند مشخصات ساده وارد کن تا پروفایل پتت آماده بشه.</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <Card>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3e9] text-xl">🐾</span>
            <div><h2 className="font-black text-[#294331]">نوع حیوان خانگی</h2><p className="mt-1 text-xs text-slate-400">گونه پتت رو انتخاب کن.</p></div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {speciesOptions.map(option => (
              <button
                key={option.value}
                type="button"
                aria-pressed={form.species === option.value}
                onClick={() => set("species", option.value)}
                className={`rounded-2xl border p-4 text-center transition duration-200 hover:-translate-y-0.5 ${form.species === option.value ? "border-emerald-600 bg-[#f0f5ed] ring-2 ring-emerald-100" : "border-slate-100 bg-white hover:border-emerald-200"}`}
              >
                <span className="block text-3xl">{option.emoji}</span>
                <span className="mt-2 block text-sm font-extrabold text-[#34513a]">{option.label}</span>
                <span className="mt-1 block text-[10px] text-slate-400">{option.description}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-4"><h2 className="font-black text-[#294331]">تصویر حیوان</h2><p className="mt-1 text-xs text-slate-400">یک تصویر JPG، PNG یا WebP انتخاب کن (حداکثر ۵ مگابایت).</p></div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {(photoFile || pet.data?.photo_url) && (
              <img src={photoFile ? URL.createObjectURL(photoFile) : getMediaUrl(pet.data?.photo_url)} alt="پیش‌نمایش تصویر حیوان" className="h-28 w-28 rounded-2xl object-cover" />
            )}
            <div className="space-y-2">
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setPhotoFile(event.target.files?.[0] ?? null)} className="block w-full text-sm text-slate-600 file:ml-3 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-800" />
              {pet.data?.photo_url && !photoFile && (
                <Button type="button" size="sm" variant="ghost" onClick={async () => {
                  try {
                    await petsApi.deletePhoto(petId!);
                    await qc.invalidateQueries({ queryKey: ["pet", petId] });
                    toast.show("تصویر حیوان حذف شد.", "success");
                  } catch { toast.show("حذف تصویر انجام نشد.", "error"); }
                }}>حذف تصویر فعلی</Button>
              )}
              {photoFile && <Button type="button" size="sm" variant="ghost" onClick={() => setPhotoFile(null)}>لغو انتخاب تصویر</Button>}
            </div>
          </div>
        </Card>

        <Card>
          <div className="mb-5"><h2 className="font-black text-[#294331]">اطلاعات پایه</h2><p className="mt-1 text-xs text-slate-400">مشخصات اصلی پروفایل رو وارد کن.</p></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="نام حیوان" placeholder="مثلاً برفی" required maxLength={50} value={form.name} onChange={e => set("name", e.target.value)} />
            <Input label="نژاد" placeholder="مثلاً گلدن رتریور" maxLength={100} value={form.breed} onChange={e => set("breed", e.target.value)} />
            <Select label="جنسیت" value={form.gender} onChange={e => set("gender", e.target.value)}>
              <option value="male">نر</option><option value="female">ماده</option>
            </Select>
            <JalaliDatePicker label="تاریخ تولد" max={new Date().toISOString().slice(0, 10)} value={form.birth_date} onChange={value => set("birth_date", value)} />
            <Input label="وزن (کیلوگرم)" type="number" min="0.1" max="199.9" step="0.1" placeholder="مثلاً ۴٫۵" value={form.weight_kg} onChange={e => set("weight_kg", e.target.value)} />
          </div>
        </Card>

        <Card>
          <div className="mb-4"><h2 className="font-black text-[#294331]">یادداشت‌های تکمیلی</h2><p className="mt-1 text-xs text-slate-400">اطلاعاتی که بهتره هنگام دریافت خدمات بدونیم.</p></div>
          <Textarea label="توضیحات (اختیاری)" rows={4} maxLength={1000} placeholder="حساسیت‌ها، عادت‌ها یا نکات مهم درباره پتت…" value={form.notes} onChange={e => set("notes", e.target.value)} />
        </Card>

        <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-400">گونه انتخاب‌شده: {selectedSpecies.emoji} {selectedSpecies.label}</p>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={() => nav("/dashboard/pets")}>انصراف</Button>
            <Button type="submit" loading={save.isPending}>{petId ? "ذخیره تغییرات" : "ثبت حیوان"}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}

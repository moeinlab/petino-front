import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { petsApi } from "../../api/pets";
import { Badge, Button, Card, EmptyState, Skeleton } from "../../components/ui";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../lib/formatters";
import { getMediaUrl } from "../../lib/center-images";
import type { Pet } from "../../types";

const speciesLabels: Record<string, string> = {
  dog: "سگ",
  cat: "گربه",
  bird: "پرنده",
  rabbit: "خرگوش",
  other: "سایر",
};
const speciesEmoji: Record<string, string> = {
  dog: "🐶",
  cat: "🐱",
  bird: "🐦",
  rabbit: "🐰",
  other: "🐾",
};

function PetCard({ pet, onRemove }: { pet: Pet; onRemove: (id: number) => void }) {
  const photo = getMediaUrl(pet.photo_url);
  return (
    <Card className="group overflow-hidden !p-0 transition duration-300 hover:-translate-y-1 hover:border-emerald-100 hover:shadow-lg">
      <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-[#eef3e8] to-[#f8f5ed]">
        {photo ? (
          <img src={photo} alt={pet.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="text-7xl transition duration-300 group-hover:scale-110">{speciesEmoji[pet.species] ?? "🐾"}</span>
        )}
        <span className="absolute bottom-3 right-3 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-bold text-[#45634b] backdrop-blur">
          {speciesLabels[pet.species] ?? "حیوان خانگی"}
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-lg font-black text-[#294331]">{pet.name}</h2>{pet.is_deleted && <Badge tone="orange">غیرفعال</Badge>}</div>
            <p className="mt-1 truncate text-sm text-slate-500">{pet.breed || "نژاد ثبت نشده"}</p>
          </div>
          <span className="rounded-xl bg-[#f2f5ee] px-3 py-2 text-xs font-bold text-[#55705a]">{pet.gender === "male" ? "نر" : "ماده"}</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4">
          <div>
            <p className="text-[11px] text-slate-400">وزن</p>
            <p className="mt-1 text-sm font-bold text-slate-700">{pet.weight_kg ? `${pet.weight_kg} کیلوگرم` : "ثبت نشده"}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">تاریخ تولد</p>
            <p className="mt-1 text-sm font-bold text-slate-700">{pet.birth_date ? formatDate(pet.birth_date) : "ثبت نشده"}</p>
          </div>
        </div>
        {pet.notes && <p className="mt-3 line-clamp-2 text-xs leading-6 text-slate-500">{pet.notes}</p>}
        <div className="mt-5 flex items-center gap-2">
          <Link to={`/dashboard/pets/${pet.id}/edit`} className="flex-1"><Button size="sm" variant="secondary" className="w-full">ویرایش اطلاعات</Button></Link>
          {!pet.is_deleted && <Button size="sm" variant="ghost" className="text-rose-600 hover:bg-rose-50" onClick={() => onRemove(pet.id)}>غیرفعال‌سازی</Button>}
        </div>
      </div>
    </Card>
  );
}

export default function PetsListPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const query = useQuery({
    queryKey: ["pets"],
    queryFn: async () => (await petsApi.list()).data,
  });
  const pets = query.data?.items ?? [];

  const remove = async (id: number) => {
    if (!confirm("از حذف این حیوان مطمئنی؟")) return;
    try {
      await petsApi.remove(id);
      await queryClient.invalidateQueries({ queryKey: ["pets"] });
      toast.show("حیوان حذف شد.", "success");
    } catch {
      toast.show("حذف انجام نشد.", "error");
    }
  };

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[1.75rem] bg-[#edf2e8] px-6 py-7 sm:px-8">
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="section-kicker">همراهان دوست‌داشتنی تو</p>
            <h1 className="mt-2 text-2xl font-black text-[#294331] sm:text-3xl">حیوانات من</h1>
            <p className="mt-2 text-sm leading-7 text-[#687b69]">پروفایل هر کدوم از پت‌هات رو اینجا نگه دار تا رزرو خدمات آسون‌تر بشه.</p>
          </div>
          <Link to="/dashboard/pets/new"><Button>＋ افزودن حیوان</Button></Link>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-700">{query.isLoading ? "در حال دریافت اطلاعات…" : `${pets.length} حیوان ثبت‌شده`}</p>
        <Link to="/dashboard" className="text-xs font-semibold text-emerald-700 hover:text-emerald-900">بازگشت به داشبورد ←</Link>
      </div>

      {query.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => <Card key={index}><Skeleton className="h-36" /><Skeleton className="mt-4 h-5 w-2/3" /><Skeleton className="mt-3 h-12" /></Card>)}
        </div>
      ) : query.isError ? (
        <EmptyState title="دریافت اطلاعات ممکن نشد" description="اتصال سرور را بررسی کن و دوباره تلاش کن." />
      ) : pets.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#dce5d8] bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#eff4eb] text-5xl">🐾</div>
          <h2 className="mt-5 text-lg font-black text-[#294331]">هنوز همراهی اضافه نکردی</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-slate-500">با ساخت اولین پروفایل، اطلاعات پتت همیشه آماده ثبت رزرو خواهد بود.</p>
          <Link to="/dashboard/pets/new" className="mt-5 inline-block"><Button>افزودن اولین حیوان</Button></Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {pets.map((pet) => <PetCard key={pet.id} pet={pet} onRemove={remove} />)}
        </div>
      )}
    </div>
  );
}

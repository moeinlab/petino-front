import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { petsApi } from "../../api/pets";
import { Button, Card, SectionTitle, EmptyState } from "../../components/ui";
import { useToast } from "../../hooks/useToast";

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
    <>
      <SectionTitle
        title="حیوانات من"
        description="اطلاعات همراهان کوچولوت رو مدیریت کن."
        action={<Link to="/dashboard/pets/new"><Button>＋ افزودن حیوان</Button></Link>}
      />
      {query.isLoading ? (
        <p>در حال بارگذاری...</p>
      ) : query.isError ? (
        <EmptyState title="خطا در دریافت اطلاعات" description="اتصال سرور را بررسی کن." />
      ) : pets.length === 0 ? (
        <EmptyState title="هنوز حیوانی اضافه نکردی" description="با افزودن اطلاعات پتت، رزرو خدمات راحت‌تر می‌شه." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pets.map((pet) => (
            <Card key={pet.id}>
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">
                  {pet.species === "cat" ? "🐱" : pet.species === "dog" ? "🐶" : "🐾"}
                </div>
                <div>
                  <h3 className="font-bold">{pet.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">{pet.breed || pet.species}</p>
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <div className="flex gap-2"><Link to={`/dashboard/pets/${pet.id}/edit`}><Button size="sm" variant="secondary">ویرایش</Button></Link><Button size="sm" variant="danger" onClick={() => remove(pet.id)}>حذف</Button></div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

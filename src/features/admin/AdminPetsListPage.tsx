import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { PetSpecies } from "../../types";
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, Pagination, SectionTitle, Select } from "../../components/ui";
import { useToast } from "../../hooks/useToast";

const LIMIT = 12;
const speciesNames: Record<PetSpecies, string> = { dog: "سگ", cat: "گربه", bird: "پرنده", rabbit: "خرگوش", other: "سایر" };
export default function AdminPetsListPage() {
  const [page, setPage] = useState(1); const [species, setSpecies] = useState(""); const [ownerId, setOwnerId] = useState(""); const [showDeleted, setShowDeleted] = useState(false); const [selected, setSelected] = useState<{ id: number; name: string } | null>(null);
  const qc = useQueryClient(); const toast = useToast();
  const query = useQuery({ queryKey: ["admin-pets", page, species, ownerId, showDeleted], queryFn: async () => (await adminApi.pets({ page, limit: LIMIT, is_deleted: showDeleted, ...(species ? { species } : {}), ...(ownerId.trim() ? { owner_id: Number(ownerId) } : {}) })).data });
  const remove = useMutation({ mutationFn: (id: number) => adminApi.deletePet(id), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-pets"] }); toast.show("حیوان غیرفعال شد.", "success"); setSelected(null); }, onError: () => toast.show("غیرفعال‌سازی حیوان انجام نشد.", "error") });
  const items = query.data?.items ?? []; const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / (query.data?.limit ?? LIMIT)));
  const filterChanged = () => setPage(1);
  return <>
    <SectionTitle title="مدیریت حیوانات" description="اطلاعات حیوانات ثبت‌شده و مالک آن‌ها را مدیریت کن." action={<Link to="/dashboard/pets/new"><Button>＋ افزودن حیوان</Button></Link>} />
    <Card className="mb-5"><div className="grid gap-3 md:grid-cols-3"><Select label="گونه" value={species} onChange={e => { setSpecies(e.target.value); filterChanged(); }}><option value="">همه گونه‌ها</option><option value="dog">سگ</option><option value="cat">گربه</option><option value="bird">پرنده</option><option value="rabbit">خرگوش</option><option value="other">سایر</option></Select><Input label="شناسه صاحب حیوان" type="number" min="1" placeholder="مثلاً ۱۲" value={ownerId} onChange={e => { setOwnerId(e.target.value); filterChanged(); }} /><div className="flex items-end"><label className="inline-flex items-center gap-2 pb-3 text-sm text-slate-600"><input type="checkbox" className="h-4 w-4 accent-emerald-700" checked={showDeleted} onChange={e => { setShowDeleted(e.target.checked); filterChanged(); }} />نمایش حیوانات حذف‌شده</label></div></div></Card>
    {query.isLoading ? <p className="py-10 text-center text-slate-500">در حال دریافت حیوانات…</p> : query.isError ? <EmptyState title="دریافت حیوانات ممکن نشد" description="اتصال سرور یا دسترسی مدیر سیستم را بررسی کن." /> : !items.length ? <EmptyState title="حیوانی برای نمایش نیست" description="فیلترها را تغییر بده یا حیوان جدیدی ثبت کن." /> : <div className="grid gap-4 lg:grid-cols-2">{items.map(pet => <Card key={pet.id}><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3">{pet.photo_url ? <img src={pet.photo_url} alt={pet.name} className="h-14 w-14 rounded-xl object-cover" /> : <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-emerald-50 text-2xl">🐾</div>}<div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-800">{pet.name}</h3>{pet.is_deleted && <Badge tone="orange">حذف‌شده</Badge>}</div><p className="mt-1 text-sm text-slate-500">{speciesNames[pet.species]}{pet.breed ? ` · ${pet.breed}` : ""} · {pet.gender === "male" ? "نر" : "ماده"}</p></div></div><span className="text-xs text-slate-400">#{pet.id}</span></div><div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm"><p><span className="text-slate-500">صاحب حیوان: </span><b>{pet.owner.full_name}</b></p><p className="mt-1 text-xs text-slate-500">{pet.owner.email}{pet.owner.phone ? ` · ${pet.owner.phone}` : ""} · شناسه {pet.owner.id}</p></div><div className="mt-4 flex flex-wrap justify-end gap-2"><Link to={`/dashboard/pets/${pet.id}/edit`}><Button size="sm" variant="secondary">ویرایش</Button></Link>{!pet.is_deleted && <Button size="sm" variant="secondary" onClick={() => setSelected({ id: pet.id, name: pet.name })}>غیرفعال‌سازی</Button>}</div></Card>)}</div>}
    {!query.isLoading && !query.isError && pages > 1 && <div className="mt-7"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
    <ConfirmDialog open={!!selected} onClose={() => setSelected(null)} onConfirm={() => selected && remove.mutate(selected.id)} title="غیرفعال‌سازی حیوان">با تأیید این عملیات، درخواست حذف برای «{selected?.name}» به سرور ارسال می‌شود. ادامه می‌دهی؟</ConfirmDialog>
  </>;
}

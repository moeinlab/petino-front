import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { petsApi } from "../../api/pets";
import { reservationsApi } from "../../api/reservations";
import { Badge, Button, Card, EmptyState, Skeleton } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";
import type { ReservationStatus } from "../../types";

const statusLabels: Record<ReservationStatus, string> = {
  pending_payment: "در انتظار پرداخت",
  confirmed: "قطعی",
  completed: "انجام‌شده",
  cancelled: "لغوشده",
  expired: "منقضی",
  refund_needed: "در انتظار بازگشت وجه",
};

const statusTones: Record<ReservationStatus, "green" | "yellow" | "red" | "gray" | "orange"> = {
  pending_payment: "yellow",
  confirmed: "green",
  completed: "gray",
  cancelled: "red",
  expired: "gray",
  refund_needed: "orange",
};

function reservationDate(reservation: {
  start_date?: string | null;
  end_date?: string | null;
  slot_start?: string | null;
}) {
  if (reservation.start_date && reservation.end_date) {
    return `${formatDate(reservation.start_date)} تا ${formatDate(reservation.end_date)}`;
  }
  return reservation.slot_start ? formatDateTime(reservation.slot_start) : "زمان ثبت نشده";
}

export default function OwnerDashboardPage() {
  const petsQuery = useQuery({
    queryKey: ["pets"],
    queryFn: async () => (await petsApi.list()).data,
  });
  const reservationsQuery = useQuery({
    queryKey: ["owner-dashboard-reservations"],
    queryFn: async () => (await reservationsApi.list({ page: 1, limit: 5 })).data,
  });
  const pendingQuery = useQuery({
    queryKey: ["owner-dashboard-pending"],
    queryFn: async () => (await reservationsApi.list({ status: "pending_payment", page: 1, limit: 1 })).data,
  });

  const pets = petsQuery.data?.items ?? [];
  const reservations = reservationsQuery.data?.items ?? [];

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[2rem] bg-[#eaf1e5] px-6 py-8 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -left-8 -top-12 h-48 w-48 rounded-full bg-white/40 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <span className="eyebrow-pill"><span className="eyebrow-dot" /> فضای اختصاصی پتینو</span>
            <h1 className="mt-4 text-2xl font-black leading-relaxed text-[#294331] sm:text-3xl">همه‌چیز برای مراقبت از دوست کوچولوت، یک‌جا جمع شده.</h1>
            <p className="mt-2 text-sm leading-7 text-[#607463]">حیوانات خانگی، رزروها و وضعیت خدماتت رو از اینجا مدیریت کن.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/centers"><Button>＋ ثبت رزرو جدید</Button></Link>
              <Link to="/dashboard/pets"><Button variant="secondary">مدیریت حیوانات</Button></Link>
            </div>
          </div>
          <div className="hidden shrink-0 items-center justify-center sm:flex">
            <div className="animate-float flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-white/60 bg-white/60 text-7xl shadow-sm">🐕</div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="animate-rise">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">حیوانات من</span>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf3e9] text-xl">🐾</span>
          </div>
          <div className="mt-4 text-3xl font-black text-[#294331]">{petsQuery.isLoading ? "…" : petsQuery.isError ? "—" : pets.length}</div>
          <Link to="/dashboard/pets" className="mt-2 inline-block text-xs font-bold text-emerald-700 hover:text-emerald-900">مشاهده حیوانات ←</Link>
        </Card>
        <Card className="animate-rise">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">کل رزروها</span>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f5f0e5] text-xl">▣</span>
          </div>
          <div className="mt-4 text-3xl font-black text-[#294331]">{reservationsQuery.isLoading ? "…" : reservationsQuery.isError ? "—" : reservationsQuery.data?.total ?? 0}</div>
          <Link to="/dashboard/reservations" className="mt-2 inline-block text-xs font-bold text-emerald-700 hover:text-emerald-900">مشاهده رزروها ←</Link>
        </Card>
        <Card className="animate-rise">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">در انتظار پرداخت</span>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-xl">◷</span>
          </div>
          <div className="mt-4 text-3xl font-black text-[#294331]">{pendingQuery.isLoading ? "…" : pendingQuery.isError ? "—" : pendingQuery.data?.total ?? 0}</div>
          <Link to="/dashboard/reservations" className="mt-2 inline-block text-xs font-bold text-emerald-700 hover:text-emerald-900">پیگیری پرداخت‌ها ←</Link>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.35fr_.85fr]">
        <div>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div><p className="section-kicker">آخرین فعالیت‌ها</p><h2 className="mt-1 text-xl font-black text-[#294331]">رزروهای اخیر</h2></div>
            <Link to="/dashboard/reservations" className="text-xs font-bold text-emerald-700">همه رزروها ←</Link>
          </div>
          {reservationsQuery.isLoading ? (
            <div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
          ) : reservationsQuery.isError ? (
            <EmptyState title="دریافت رزروها ممکن نشد" description="لطفاً کمی بعد دوباره تلاش کن." />
          ) : reservations.length === 0 ? (
            <EmptyState title="هنوز رزروی ثبت نکردی" description="از بین مراکز خدماتی، اولین نوبت مناسب رو انتخاب کن." />
          ) : (
            <div className="space-y-3">
              {reservations.map((reservation) => (
                <Card key={reservation.id} className="transition duration-300 hover:-translate-y-0.5 hover:border-emerald-100">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-800">{reservation.center.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{reservation.service.name} · {reservation.pet.name}</p>
                      <p className="mt-2 text-xs text-slate-400">{reservationDate(reservation)}</p>
                    </div>
                    <div className="text-left">
                      <Badge tone={statusTones[reservation.status]}>{statusLabels[reservation.status]}</Badge>
                      <p className="mt-2 text-sm font-extrabold text-emerald-800">{formatPrice(reservation.total_price)}</p>
                    </div>
                  </div>
                  {reservation.status === "pending_payment" && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <Link to={`/reservations/${reservation.id}/pay`} className="text-xs font-bold text-emerald-700">ادامه پرداخت ←</Link>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="mb-4"><p className="section-kicker">همراهان تو</p><h2 className="mt-1 text-xl font-black text-[#294331]">حیوانات خانگی</h2></div>
          <Card className="h-fit">
            {petsQuery.isLoading ? (
              <div className="space-y-4"><Skeleton className="h-14" /><Skeleton className="h-14" /></div>
            ) : petsQuery.isError ? (
              <p className="text-sm leading-7 text-slate-500">دریافت اطلاعات حیوانات ممکن نشد.</p>
            ) : pets.length === 0 ? (
              <div className="py-3 text-center">
                <div className="text-4xl">🐾</div>
                <p className="mt-3 font-bold text-slate-700">هنوز حیوانی اضافه نکردی</p>
                <p className="mt-1 text-xs leading-6 text-slate-500">برای ثبت رزرو، ابتدا اطلاعات حیوانت رو اضافه کن.</p>
                <Link to="/dashboard/pets/new" className="mt-4 inline-block"><Button size="sm">افزودن حیوان</Button></Link>
              </div>
            ) : (
              <div className="space-y-4">
                {pets.slice(0, 4).map((pet) => (
                  <div key={pet.id} className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf3e9] text-2xl">{pet.species === "cat" ? "🐱" : pet.species === "dog" ? "🐶" : pet.species === "bird" ? "🐦" : pet.species === "rabbit" ? "🐰" : "🐾"}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2"><p className="truncate font-bold text-slate-800">{pet.name}</p>{pet.is_deleted && <Badge tone="orange">غیرفعال</Badge>}</div>
                      <p className="mt-1 truncate text-xs text-slate-500">{pet.breed || pet.species}</p>
                    </div>
                    <Link to={`/dashboard/pets/${pet.id}/edit`} className="text-xs font-semibold text-emerald-700">ویرایش</Link>
                  </div>
                ))}
                <Link to="/dashboard/pets" className="block border-t border-slate-100 pt-3 text-center text-xs font-bold text-emerald-700">مدیریت همه حیوانات ←</Link>
              </div>
            )}
          </Card>
          <div className="mt-4 rounded-2xl border border-[#e7ebdf] bg-[#f4f5ee] p-5">
            <div className="text-2xl">🌿</div>
            <h3 className="mt-2 font-bold text-[#34513a]">مراقبت بهتر، با خیال راحت‌تر</h3>
            <p className="mt-1 text-xs leading-6 text-[#718071]">پتینو کمک می‌کنه خدمات موردنیاز دوست کوچولوت رو راحت‌تر پیدا و پیگیری کنی.</p>
            <Link to="/centers" className="mt-3 inline-block text-xs font-bold text-emerald-700">دیدن مراکز خدماتی ←</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

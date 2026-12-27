import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import { Badge, Button, Card, EmptyState, SectionTitle } from "../../components/ui";

function MetricCard({ label, value, note, icon }: { label: string; value?: number; note: string; icon: string }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-black tracking-tight text-slate-900 tabular-nums">
            {value === undefined ? "—" : value.toLocaleString("fa-IR")}
          </p>
          <p className="mt-2 text-xs text-slate-400">{note}</p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-xl">{icon}</span>
      </div>
    </Card>
  );
}

const shortcuts = [
  { to: "/dashboard/pending-centers", title: "بررسی درخواست مراکز", description: "مشاهده مدارک و تأیید یا رد درخواست‌ها", icon: "✓" },
  { to: "/dashboard/centers", title: "مدیریت مراکز", description: "ویرایش، بررسی وضعیت و تعلیق مراکز", icon: "⌂" },
  { to: "/dashboard/users", title: "مدیریت کاربران", description: "جست‌وجو، ویرایش و مدیریت حساب‌ها", icon: "♙" },
  { to: "/dashboard/admin-reservations", title: "مدیریت رزروها", description: "مشاهده و پیگیری رزروهای پلتفرم", icon: "▣" },
  { to: "/dashboard/services", title: "مدیریت خدمات", description: "بررسی خدمات ثبت‌شده در مراکز", icon: "✚" },
  { to: "/dashboard/pets", title: "مدیریت حیوانات", description: "مشاهده اطلاعات حیوانات ثبت‌شده", icon: "🐾" },
];

export default function AdminDashboardPage() {
  const users = useQuery({
    queryKey: ["admin-dashboard", "users"],
    queryFn: async () => (await adminApi.users({ page: 1, limit: 1 })).data,
  });
  const centers = useQuery({
    queryKey: ["admin-dashboard", "centers"],
    queryFn: async () => (await adminApi.centers({ page: 1, limit: 1 })).data,
  });
  const services = useQuery({
    queryKey: ["admin-dashboard", "services"],
    queryFn: async () => (await adminApi.services({ page: 1, limit: 1 })).data,
  });
  const reservations = useQuery({
    queryKey: ["admin-dashboard", "reservations"],
    queryFn: async () => (await adminApi.reservations({ page: 1, limit: 1 })).data,
  });
  const pending = useQuery({
    queryKey: ["admin-dashboard", "pending-centers"],
    queryFn: async () => (await adminApi.pendingCenters({ page: 1, limit: 5 })).data,
  });

  const pendingItems = pending.data?.items ?? [];
  const metricsLoading = users.isLoading || centers.isLoading || services.isLoading || reservations.isLoading;
  const metricsError = users.isError && centers.isError && services.isError && reservations.isError;

  return (
    <>
      <SectionTitle
        title="نمای کلی مدیریت"
        description="وضعیت کلی پتینو و مهم‌ترین بخش‌های مدیریتی را از اینجا دنبال کن."
        action={<Link to="/dashboard/pending-centers"><Button>بررسی درخواست‌ها</Button></Link>}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="کاربران ثبت‌شده" value={users.data?.total} note="تمام نقش‌های کاربری" icon="♙" />
        <MetricCard label="مراکز ثبت‌شده" value={centers.data?.total} note="تمام وضعیت‌های مرکز" icon="⌂" />
        <MetricCard label="خدمات ثبت‌شده" value={services.data?.total} note="خدمات تمام مراکز" icon="✚" />
        <MetricCard label="رزروهای ثبت‌شده" value={reservations.data?.total} note="تمام وضعیت‌های رزرو" icon="▣" />
      </div>
      {metricsLoading && <p className="mb-5 text-xs text-slate-400">در حال به‌روزرسانی آمار…</p>}
      {metricsError && <p className="mb-5 text-xs text-rose-600">دریافت آمار از سرور ممکن نشد. بخش‌های مدیریتی همچنان در دسترس هستند.</p>}

      <div className="grid items-start gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900">درخواست‌های جدید مراکز</h2>
              <p className="mt-1 text-xs text-slate-500">مراکز منتظر بررسی و تأیید مدیر سیستم</p>
            </div>
            <Badge tone={(pending.data?.total ?? 0) > 0 ? "yellow" : "green"}>
              {pending.isLoading ? "…" : (pending.data?.total ?? 0).toLocaleString("fa-IR") + " درخواست"}
            </Badge>
          </div>
          {pending.isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-16 animate-pulse rounded-xl bg-slate-100" />)}</div>
          ) : pending.isError ? (
            <EmptyState title="دریافت درخواست‌ها ممکن نشد" description="می‌توانی از صفحه بررسی درخواست‌ها دوباره تلاش کنی." />
          ) : !pendingItems.length ? (
            <EmptyState title="درخواست بررسی‌نشده‌ای وجود ندارد" description="در حال حاضر مرکزی در صف بررسی نیست." />
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingItems.map((center) => (
                <div key={center.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">{center.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{center.city} · شناسه {center.id.toLocaleString("fa-IR")}</p>
                  </div>
                  <Link to="/dashboard/pending-centers" className="shrink-0 text-sm font-semibold text-emerald-700 hover:text-emerald-900">بررسی درخواست ←</Link>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <Link to="/dashboard/pending-centers" className="text-sm font-semibold text-emerald-700 hover:text-emerald-900">مشاهده همه درخواست‌ها</Link>
          </div>
        </Card>

        <Card>
          <h2 className="font-bold text-slate-900">دسترسی سریع</h2>
          <p className="mt-1 text-xs text-slate-500">مدیریت بخش‌های اصلی پلتفرم</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {shortcuts.map((item) => (
              <Link key={item.to} to={item.to} className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50/50">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-lg text-emerald-800 transition group-hover:bg-white">{item.icon}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-800">{item.title}</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">{item.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

import { useQuery } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import { Card, SectionTitle, Badge } from "../../components/ui";

export default function CenterDashboardPage() {
  const reservations = useQuery({ queryKey: ["center-dashboard-reservations"], queryFn: async () => (await centerAdminApi.reservations({ page: 1, limit: 1 })).data });
  const pendingReservations = useQuery({ queryKey: ["center-dashboard-pending-reservations"], queryFn: async () => (await centerAdminApi.reservations({ status: "pending_payment", page: 1, limit: 1 })).data });
  const services = useQuery({ queryKey: ["center-dashboard-services"], queryFn: async () => (await centerAdminApi.services()).data });
  const activeServices = services.data?.items.filter((item) => item.is_active).length ?? 0;
  const isLoading = reservations.isLoading || pendingReservations.isLoading || services.isLoading;
  const isError = reservations.isError || pendingReservations.isError || services.isError;
  const stats = [
    { label: "کل رزروهای ثبت‌شده", value: reservations.data?.total ?? "—", icon: "▣" },
    { label: "رزروهای در انتظار پرداخت", value: pendingReservations.data?.total ?? "—", icon: "◷" },
    { label: "خدمات فعال", value: activeServices, icon: "✚" },
  ];
  return <><SectionTitle title="داشبورد مرکز" description="نمای کلی اطلاعات مرکز بر اساس داده‌های API." />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{stats.map((item) => <Card key={item.label}><div className="flex items-center justify-between"><span className="text-sm text-slate-500">{item.label}</span><span className="text-2xl">{item.icon}</span></div><div className="mt-4 text-3xl font-black">{isLoading ? "…" : item.value}</div></Card>)}</div>
    <Card className="mt-5"><h2 className="font-bold">وضعیت اتصال</h2><p className="mt-2 text-sm text-slate-500">{isError ? "دریافت اطلاعات داشبورد با خطا مواجه شد." : "اطلاعات از endpointهای رسمی مرکز دریافت می‌شود."}</p><div className="mt-3"><Badge tone={isError ? "red" : "green"}>{isError ? "خطای دریافت اطلاعات" : "آماده"}</Badge></div></Card>
  </>;
}

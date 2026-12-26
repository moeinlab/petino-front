import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import { Button, Card, EmptyState, Input, SectionTitle, Select } from "../../components/ui";
import { JalaliDatePicker } from "../../components/ui/JalaliDatePicker";
import { formatDate } from "../../lib/formatters";
import { useToast } from "../../hooks/useToast";

function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
function addDays(value: string, count: number) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export default function DailyCapacitiesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [serviceId, setServiceId] = useState("");
  const [dateFrom, setDateFrom] = useState(todayISO());
  const [dateTo, setDateTo] = useState(addDays(todayISO(), 30));
  const [capacity, setCapacity] = useState("1");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingCapacity, setEditingCapacity] = useState("");

  const centerQuery = useQuery({ queryKey: ["center-admin-center"], queryFn: async () => (await centerAdminApi.center()).data });
  const servicesQuery = useQuery({ queryKey: ["center-services-admin"], queryFn: async () => (await centerAdminApi.services()).data });
  const services = useMemo(() => (servicesQuery.data?.items ?? []).filter((service) => service.daily_capacity !== null && service.daily_capacity !== undefined), [servicesQuery.data]);
  const selectedServiceId = Number(serviceId || services[0]?.id || 0);
  useEffect(() => {
    const selected = services.find((service) => service.id === selectedServiceId);
    if (selected?.daily_capacity) setCapacity(String(selected.daily_capacity));
  }, [selectedServiceId, services]);
  const supportedCenter = centerQuery.data?.type === "boarding";
  const validRange = !!dateFrom && !!dateTo && dateFrom <= dateTo;
  const query = useQuery({
    queryKey: ["daily-capacities", selectedServiceId, dateFrom, dateTo],
    queryFn: async () => (await centerAdminApi.dailyCapacities({ service_id: selectedServiceId, date_from: dateFrom, date_to: dateTo, page: 1, limit: 100 })).data,
    enabled: supportedCenter && !!selectedServiceId && validRange,
  });
  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["daily-capacities"] });
    await qc.invalidateQueries({ queryKey: ["center-services-admin"] });
  };
  const bulk = useMutation({
    mutationFn: () => centerAdminApi.bulkDailyCapacities({ service_id: selectedServiceId, date_from: dateFrom, date_to: dateTo, capacity: Number(capacity) }),
    onSuccess: async ({ data }) => { await refresh(); toast.show(`${data.created} روز ایجاد و ${data.updated} روز به‌روزرسانی شد.`, "success"); },
    onError: () => toast.show("ثبت ظرفیت‌ها انجام نشد. بازه و مقدار ظرفیت را بررسی کن.", "error"),
  });
  const update = useMutation({
    mutationFn: () => centerAdminApi.updateDailyCapacity(editingId!, { capacity: Number(editingCapacity) }),
    onSuccess: async () => { setEditingId(null); await refresh(); toast.show("ظرفیت روز ویرایش شد.", "success"); },
    onError: () => toast.show("ویرایش ظرفیت انجام نشد.", "error"),
  });
  const remove = useMutation({
    mutationFn: (id: number) => centerAdminApi.deleteDailyCapacity(id),
    onSuccess: async () => { await refresh(); toast.show("ظرفیت روز حذف شد.", "success"); },
    onError: () => toast.show("حذف ظرفیت انجام نشد.", "error"),
  });

  if (centerQuery.isLoading) return <p>در حال دریافت اطلاعات مرکز…</p>;
  if (centerQuery.isError) return <EmptyState title="دریافت اطلاعات مرکز ممکن نشد" description="اتصال سرور را بررسی کن و دوباره تلاش کن." />;
  if (!supportedCenter) return <EmptyState title="این بخش برای مرکز شما فعال نیست" description="مدیریت ظرفیت روزانه فقط برای مراکز اقامت (boarding) در دسترس است." />;

  return <>
    <SectionTitle title="ظرفیت روزانه" description="ظرفیت هر خدمت را برای یک بازه از تاریخ‌ها ثبت یا به‌روزرسانی کن." />
    <Card className="mb-5">
      {servicesQuery.isLoading ? <p className="text-sm text-slate-500">در حال دریافت خدمات…</p> : services.length === 0 ? <EmptyState title="خدمتی با ظرفیت روزانه پیدا نشد" description="ابتدا در بخش خدمات، برای خدمت موردنظر ظرفیت روزانه تعریف کن." /> : <>
        <div className="grid gap-4 md:grid-cols-2">
          <Select label="خدمت" value={String(selectedServiceId || "")} onChange={(event) => setServiceId(event.target.value)}>
            {services.map((service) => <option key={service.id} value={service.id}>{service.name} · ظرفیت پایه {service.daily_capacity}</option>)}
          </Select>
          <Input label="ظرفیت هر روز (برای بستن روز، صفر وارد کن)" type="number" min="0" step="1" value={capacity} onChange={(event) => setCapacity(event.target.value)} />
          <JalaliDatePicker label="از تاریخ" value={dateFrom} onChange={setDateFrom} />
          <JalaliDatePicker label="تا تاریخ" value={dateTo} min={dateFrom} onChange={setDateTo} />
        </div>
        {(!validRange || !Number.isInteger(Number(capacity)) || Number(capacity) < 0) && <p className="mt-3 text-xs text-rose-600">بازه تاریخ معتبر و ظرفیت یک عدد صحیح بزرگ‌تر یا مساوی صفر باشد.</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs leading-6 text-slate-500">ثبت گروهی، ظرفیت تمام روزهای بازه را ایجاد یا مقدار موجود را به‌روزرسانی می‌کند.</p>
          <Button loading={bulk.isPending} disabled={!selectedServiceId || !validRange || !Number.isInteger(Number(capacity)) || Number(capacity) < 1} onClick={() => bulk.mutate()}>ثبت / به‌روزرسانی بازه</Button>
        </div>
      </>}
    </Card>

    {services.length > 0 && <>
      <div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-slate-800">ظرفیت‌های ثبت‌شده</h2><span className="text-xs text-slate-400">{query.data?.total ?? 0} روز</span></div>
      {query.isLoading ? <p className="py-8 text-center text-slate-500">در حال دریافت ظرفیت‌ها…</p> : query.isError ? <EmptyState title="دریافت ظرفیت‌ها ممکن نشد" description="اتصال سرور را بررسی کن و دوباره تلاش کن." /> : !query.data?.items.length ? <EmptyState title="ظرفیتی برای این بازه ثبت نشده" description="با انتخاب بازه و ظرفیت، روزهای موردنظر را ثبت کن." /> : <div className="space-y-3">
        {query.data.items.map((item) => <Card key={item.id} className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="font-bold">{formatDate(item.date)}</p><p className="mt-1 text-xs text-slate-500">رزرو شده: {item.reserved_count} از {item.capacity}</p></div>
          {editingId === item.id ? <div className="flex flex-wrap items-center gap-2"><Input aria-label="ظرفیت جدید" type="number" min="0" value={editingCapacity} onChange={(event) => setEditingCapacity(event.target.value)} className="w-24" /><Button size="sm" loading={update.isPending} disabled={!Number.isInteger(Number(editingCapacity)) || Number(editingCapacity) < item.reserved_count || Number(editingCapacity) < 0} onClick={() => update.mutate()}>ذخیره</Button><Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>انصراف</Button></div> : <div className="flex items-center gap-3"><span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">{item.capacity === 0 ? "بسته" : `ظرفیت: ${item.capacity}`}</span><Button size="sm" variant="secondary" onClick={() => { setEditingId(item.id); setEditingCapacity(String(item.capacity)); }}>ویرایش</Button><Button size="sm" variant="danger" disabled={item.reserved_count !== 0 || remove.isPending} onClick={() => { if (window.confirm("ظرفیت این روز حذف شود؟")) remove.mutate(item.id); }}>حذف</Button></div>}
          {item.reserved_count > 0 && <p className="w-full text-xs text-amber-700">به دلیل وجود رزرو، حذف این روز امکان‌پذیر نیست.</p>}
        </Card>)}
      </div>}
    </>}
  </>;
}

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { centersApi } from "../../api/centers";
import { petsApi } from "../../api/pets";
import { reservationsApi } from "../../api/reservations";
import { Button, Card, Input, Select, SectionTitle } from "../../components/ui";
import { JalaliDatePicker } from "../../components/ui/JalaliDatePicker";
import { formatDate, formatPrice } from "../../lib/formatters";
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
function nightCount(start: string, end: string) {
  if (!start || !end) return 0;
  return Math.max(0, Math.round((new Date(`${end}T00:00:00Z`).getTime() - new Date(`${start}T00:00:00Z`).getTime()) / 86400000));
}

export default function CreateReservationPage() {
  const [params] = useSearchParams();
  const centerId = Number(params.get("center") || 0);
  const serviceId = Number(params.get("service") || 0);
  const [petId, setPetId] = useState("");
  const [date, setDate] = useState(params.get("date") || "");
  const [slot, setSlot] = useState("");
  const [startDate, setStartDate] = useState(params.get("start_date") || "");
  const [endDate, setEndDate] = useState(params.get("end_date") || "");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const center = useQuery({ queryKey: ["center", centerId], queryFn: async () => (await centersApi.get(centerId)).data, enabled: !!centerId });
  const services = useQuery({ queryKey: ["center-services", centerId], queryFn: async () => (await centersApi.services(centerId)).data, enabled: !!centerId });
  const pets = useQuery({ queryKey: ["pets"], queryFn: async () => (await petsApi.list()).data });
  const service = services.data?.items.find((item) => item.id === serviceId);
  const isStay = center.data?.type === "boarding";
  const nights = useMemo(() => nightCount(startDate, endDate), [startDate, endDate]);
  const validStayDates = !!startDate && !!endDate && nights > 0;
  const availability = useQuery({
    queryKey: ["availability", centerId, serviceId, isStay ? startDate : date, isStay ? endDate : ""],
    queryFn: async () => (await centersApi.availability(centerId, serviceId, isStay ? { start_date: startDate, end_date: endDate } : { date })).data,
    enabled: !!centerId && !!serviceId && (isStay ? validStayDates : !!date),
  });
  const stayAvailable = availability.data?.is_available ?? (availability.data?.daily_capacities?.length ? availability.data.daily_capacities.every((item) => item.is_available) : false);

  const submit = async () => {
    if (!petId) return;
    if (isStay ? !validStayDates || !stayAvailable : !slot || !date) return;
    setBusy(true);
    try {
      const payload = isStay
        ? { service_id: serviceId, pet_id: Number(petId), start_date: startDate, end_date: endDate }
        : { service_id: serviceId, pet_id: Number(petId), slot_start: `${date}T${slot}:00` };
      const { data } = await reservationsApi.create(payload);
      navigate(`/reservations/${data.id}/pay`);
    } catch {
      toast.show(isStay ? "ظرفیت این بازه در دسترس نیست یا رزرو انجام نشد. تاریخ دیگری انتخاب کن." : "این زمان در دسترس نیست یا رزرو انجام نشد. زمان دیگری انتخاب کن.", "error");
    } finally {
      setBusy(false);
    }
  };

  return <><SectionTitle title={isStay ? "رزرو اقامت و نگهداری" : "رزرو نوبت"} description={isStay ? "حیوان و تاریخ ورود و خروج را انتخاب کن." : "حیوان، تاریخ و ساعت مورد نظرت رو انتخاب کن."} />
    <Card className="max-w-2xl">
      <div className="mb-5 rounded-xl bg-emerald-50 p-4"><p className="text-xs text-emerald-700">مرکز انتخاب‌شده</p><p className="mt-1 font-bold">{center.data?.name || "در حال دریافت اطلاعات مرکز..."}</p><p className="mt-1 text-sm text-slate-600">{service?.name} {service ? `· ${formatPrice(service.price)}${isStay ? " / هر شب" : ""}` : ""}</p></div>
      <div className="space-y-4">
        <Select label="حیوان خانگی" value={petId} onChange={(e) => setPetId(e.target.value)}><option value="">انتخاب حیوان</option>{pets.data?.items.map((pet) => <option key={pet.id} value={pet.id}>{pet.name}</option>)}</Select>
        {isStay ? <>
          <div className="grid gap-4 sm:grid-cols-2">
            <JalaliDatePicker label="تاریخ ورود" value={startDate} min={todayISO()} onChange={(value) => { setStartDate(value); if (endDate && value >= endDate) setEndDate(""); }} />
            <JalaliDatePicker label="تاریخ خروج" value={endDate} min={startDate ? addDays(startDate, 1) : addDays(todayISO(), 1)} onChange={setEndDate} />
          </div>
          {validStayDates && <div className="rounded-xl bg-slate-50 p-4 text-sm"><div className="flex justify-between gap-3"><span className="text-slate-500">مدت اقامت</span><b>{new Intl.NumberFormat("fa-IR").format(nights)} شب</b></div><div className="mt-2 flex justify-between gap-3"><span className="text-slate-500">مبلغ کل</span><b className="text-emerald-700">{formatPrice((service?.price ?? 0) * nights)}</b></div></div>}
          {validStayDates && <div><p className="mb-2 text-sm font-semibold">بررسی ظرفیت در بازه انتخاب‌شده</p>
            {availability.isLoading ? <p className="text-sm text-slate-500">در حال بررسی ظرفیت روزها…</p> : availability.isError ? <p className="text-sm text-rose-600">بررسی ظرفیت ممکن نشد.</p> : availability.data ? <>
              <div className={`mb-3 rounded-xl p-3 text-sm ${stayAvailable ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`}>{stayAvailable ? "ظرفیت برای تمام روزهای این بازه موجود است." : "در یک یا چند روز از بازه انتخاب‌شده ظرفیت کافی وجود ندارد."}</div>
              {(availability.data.daily_capacities?.length ?? 0) > 0 && <div className="space-y-2">{availability.data.daily_capacities?.map((item) => <div key={item.date} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs"><span>{formatDate(item.date)}</span><span className={item.is_available ? "text-emerald-700" : "text-rose-600"}>{item.reserved_count} از {item.capacity} رزرو · {item.is_available ? "موجود" : "تکمیل"}</span></div>)}</div>}
            </> : null}
          </div>}
        </> : <>
          <JalaliDatePicker label="تاریخ نوبت" value={date} min={todayISO()} onChange={(value) => { setDate(value); setSlot(""); }} />
          <div><p className="mb-2 text-sm font-semibold">ساعت‌های خالی</p>
            {!date ? <p className="text-xs text-slate-400">ابتدا تاریخ را انتخاب کن.</p>
              : availability.isLoading ? <p className="text-sm text-slate-500">در حال بررسی ظرفیت...</p>
                : availability.isError ? <p className="text-sm text-rose-600">دریافت زمان‌های خالی ممکن نشد.</p>
                  : <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{availability.data?.slots.filter((item) => item.is_available).map((item) => <button type="button" key={item.start_time} onClick={() => setSlot(item.start_time)} className={`rounded-xl border px-3 py-2 text-sm ${slot === item.start_time ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-slate-200 hover:border-emerald-400"}`}>{item.start_time}</button>)}</div>}
          </div>
        </>}
        <Button loading={busy} className="w-full" disabled={!petId || (isStay ? !validStayDates || !stayAvailable || availability.isLoading : !slot || !date)} onClick={submit}>ثبت رزرو و ادامه پرداخت</Button>
        <p className="text-xs leading-6 text-slate-400">با ثبت رزرو، ۱۵ دقیقه برای تکمیل پرداخت فرصت خواهی داشت.</p>
      </div>
    </Card>
  </>;
}

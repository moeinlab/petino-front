import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { centersApi } from "../../api/centers";
import { petsApi } from "../../api/pets";
import { reservationsApi } from "../../api/reservations";
import { Button, Card, Input, Select, SectionTitle } from "../../components/ui";
import { formatPrice } from "../../lib/formatters";
import { useToast } from "../../hooks/useToast";

export default function CreateReservationPage() {
  const [params] = useSearchParams();
  const centerId = Number(params.get("center") || 0);
  const serviceId = Number(params.get("service") || 0);
  const [petId, setPetId] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const center = useQuery({ queryKey: ["center", centerId], queryFn: async () => (await centersApi.get(centerId)).data, enabled: !!centerId });
  const services = useQuery({ queryKey: ["center-services", centerId], queryFn: async () => (await centersApi.services(centerId)).data, enabled: !!centerId });
  const pets = useQuery({ queryKey: ["pets"], queryFn: async () => (await petsApi.list()).data });
  const availability = useQuery({
    queryKey: ["availability", centerId, serviceId, date],
    queryFn: async () => (await centersApi.availability(centerId, serviceId, date)).data,
    enabled: !!centerId && !!serviceId && !!date,
  });

  const submit = async () => {
    if (!petId || !slot || !date) return;
    setBusy(true);
    try {
      const { data } = await reservationsApi.create({
        service_id: serviceId,
        pet_id: Number(petId),
        slot_start: `${date}T${slot}:00`,
      });
      navigate(`/reservations/${data.id}/pay`);
    } catch {
      toast.show("این زمان در دسترس نیست یا رزرو انجام نشد. زمان دیگری انتخاب کن.", "error");
    } finally {
      setBusy(false);
    }
  };

  const service = services.data?.items.find((item) => item.id === serviceId);
  return <><SectionTitle title="رزرو نوبت" description="حیوان، تاریخ و ساعت مورد نظرت رو انتخاب کن." />
    <Card className="max-w-2xl">
      <div className="mb-5 rounded-xl bg-emerald-50 p-4"><p className="text-xs text-emerald-700">مرکز انتخاب‌شده</p><p className="mt-1 font-bold">{center.data?.name || "در حال دریافت اطلاعات مرکز..."}</p><p className="mt-1 text-sm text-slate-600">{service?.name} {service ? `· ${formatPrice(service.price)}` : ""}</p></div>
      <div className="space-y-4">
        <Select label="حیوان خانگی" value={petId} onChange={(e) => setPetId(e.target.value)}><option value="">انتخاب حیوان</option>{pets.data?.items.map((pet) => <option key={pet.id} value={pet.id}>{pet.name}</option>)}</Select>
        <Input label="تاریخ نوبت" type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => { setDate(e.target.value); setSlot(""); }} />
        <div><p className="mb-2 text-sm font-semibold">ساعت‌های خالی</p>
          {!date ? <p className="text-xs text-slate-400">ابتدا تاریخ را انتخاب کن.</p>
            : availability.isLoading ? <p className="text-sm text-slate-500">در حال بررسی ظرفیت...</p>
              : availability.isError ? <p className="text-sm text-rose-600">دریافت زمان‌های خالی ممکن نشد.</p>
                : <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{availability.data?.slots.filter((item) => item.is_available).map((item) => <button type="button" key={item.start_time} onClick={() => setSlot(item.start_time)} className={`rounded-xl border px-3 py-2 text-sm ${slot === item.start_time ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-slate-200 hover:border-emerald-400"}`}>{item.start_time}</button>)}</div>}
        </div>
        <Button loading={busy} className="w-full" disabled={!petId || !slot} onClick={submit}>ثبت رزرو و ادامه پرداخت</Button>
        <p className="text-xs leading-6 text-slate-400">با ثبت رزرو، ۱۵ دقیقه برای پرداخت پیش‌پرداخت فرصت خواهی داشت.</p>
      </div>
    </Card>
  </>;
}

import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { centersApi } from "../../api/centers";
import { petsApi } from "../../api/pets";
import { reservationsApi } from "../../api/reservations";
import { Button, Card, Select, SectionTitle } from "../../components/ui";
import { JalaliDatePicker } from "../../components/ui/JalaliDatePicker";
import { centerTypeIcon, centerTypeLabel, formatPrice } from "../../lib/formatters";
import { getCenterFallbackPhoto, getCenterPhoto, getMediaUrl } from "../../lib/center-images";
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

  const center = useQuery({
    queryKey: ["center", centerId],
    queryFn: async () => (await centersApi.get(centerId)).data,
    enabled: !!centerId,
  });
  const services = useQuery({
    queryKey: ["center-services", centerId],
    queryFn: async () => (await centersApi.services(centerId)).data,
    enabled: !!centerId,
  });
  const pets = useQuery({
    queryKey: ["pets"],
    queryFn: async () => (await petsApi.list()).data,
  });
  const activePets = (pets.data?.items ?? []).filter((pet) => !pet.is_deleted);

  const service = services.data?.items.find((item) => item.id === serviceId);
  const isStay = center.data?.type === "boarding";
  const nights = useMemo(() => nightCount(startDate, endDate), [startDate, endDate]);
  const validStayDates = !!startDate && !!endDate && nights > 0;
  const availability = useQuery({
    queryKey: ["availability", centerId, serviceId, isStay ? startDate : date, isStay ? endDate : ""],
    queryFn: async () => (await centersApi.availability(
      centerId,
      serviceId,
      isStay ? { start_date: startDate, end_date: endDate } : { date },
    )).data,
    enabled: !!centerId && !!serviceId && !!service && (isStay ? validStayDates : !!date),
  });

  const stayAvailable = availability.data?.is_available
    ?? (availability.data?.daily_capacities?.length
      ? availability.data.daily_capacities.every((item) => item.is_available)
      : false);

  const totalPrice = isStay ? (service?.price ?? 0) * nights : (service?.price ?? 0);
  const centerPhoto = center.data
    ? getCenterPhoto(center.data.type, center.data.id, center.data.photo_url)
    : "";

  const submit = async () => {
    if (!petId || !service || !centerId || !serviceId) return;
    if (isStay ? !validStayDates || !stayAvailable : !slot || !date) return;

    setBusy(true);
    try {
      const payload = isStay
        ? { service_id: serviceId, pet_id: Number(petId), start_date: startDate, end_date: endDate }
        : { service_id: serviceId, pet_id: Number(petId), slot_start: `${date}T${slot}:00` };
      const { data } = await reservationsApi.create(payload);
      navigate(`/reservations/${data.id}/pay`);
    } catch {
      toast.show(
        isStay
          ? "ظرفیت این بازه در دسترس نیست یا رزرو انجام نشد. تاریخ دیگری انتخاب کن."
          : "این زمان در دسترس نیست یا رزرو انجام نشد. زمان دیگری انتخاب کن.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  };

  if (!centerId || !serviceId) {
    return (
      <main className="container-page py-16">
        <Card className="mx-auto max-w-xl text-center">
          <div className="text-4xl">🐾</div>
          <h1 className="mt-4 text-xl font-black text-[#304a35]">اطلاعات رزرو کامل نیست</h1>
          <p className="mt-2 text-sm leading-7 text-slate-500">برای شروع رزرو، ابتدا یک مرکز و خدمت را انتخاب کن.</p>
          <Link to="/centers"><Button className="mt-5">مشاهده مراکز</Button></Link>
        </Card>
      </main>
    );
  }

  if (center.isLoading || services.isLoading) {
    return (
      <main className="container-page py-10">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#e9eee5]" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
          <div className="h-[520px] animate-pulse rounded-[2rem] bg-white" />
          <div className="h-72 animate-pulse rounded-[2rem] bg-white" />
        </div>
      </main>
    );
  }

  if (center.isError || services.isError || !center.data || !service) {
    return (
      <main className="container-page py-16">
        <Card className="mx-auto max-w-xl text-center">
          <div className="text-4xl">🔎</div>
          <h1 className="mt-4 text-xl font-black text-[#304a35]">خدمت موردنظر پیدا نشد</h1>
          <p className="mt-2 text-sm leading-7 text-slate-500">ممکن است این خدمت دیگر قابل رزرو نباشد. از صفحه مرکز، خدمات فعال را بررسی کن.</p>
          <Link to="/centers"><Button className="mt-5">بازگشت به مراکز</Button></Link>
        </Card>
      </main>
    );
  }

  const centerData = center.data;

  return (
    <main className="container-page py-8 md:py-11">
      <Link
        to={`/centers/${centerId}`}
        className="inline-flex items-center gap-2 text-sm font-bold text-[#52734f] transition hover:-translate-x-1"
      >
        ← بازگشت به صفحه مرکز
      </Link>

      <div className="mt-5">
        <SectionTitle
          eyebrow="PETINO · BOOKING"
          title={isStay ? "رزرو اقامت حیوان خانگی" : "رزرو خدمات پتینو"}
          description={isStay
            ? "حیوان خانگی و بازه اقامت موردنظرت را انتخاب کن."
            : "حیوان خانگی، تاریخ و یکی از ساعت‌های آزاد را انتخاب کن."}
        />
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-400">
        <span className="rounded-full bg-[#e8eee3] px-3 py-2 text-[#52734f]">۱. انتخاب زمان و حیوان</span>
        <span>←</span>
        <span className="rounded-full bg-white px-3 py-2">۲. بررسی و پرداخت</span>
        <span>←</span>
        <span className="rounded-full bg-white px-3 py-2">۳. نهایی شدن رزرو</span>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <Card className="!rounded-[1.8rem] !border-[#edf0e9] !p-5 md:!p-7">
          <div className="mb-7 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf3e9] text-xl">🐾</span>
            <div>
              <h2 className="font-extrabold text-[#304a35]">اطلاعات رزرو</h2>
              <p className="mt-1 text-xs text-slate-400">موارد زیر را با دقت تکمیل کن.</p>
            </div>
          </div>

          <div className="space-y-7">
            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-extrabold text-[#405644]">۱. انتخاب حیوان خانگی</h3>
                <Link to="/dashboard/pets/new" className="text-xs font-bold text-[#52734f] hover:underline">+ افزودن حیوان</Link>
              </div>

              {pets.isLoading ? (
                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ) : pets.isError ? (
                <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">دریافت فهرست حیوانات ممکن نشد. صفحه را دوباره بارگذاری کن.</p>
              ) : activePets.length ? (
                <Select label="حیوانی که می‌خواهی برایش رزرو انجام دهی" value={petId} onChange={(event) => setPetId(event.target.value)}>
                  <option value="">انتخاب حیوان خانگی</option>
                  {activePets.map((pet) => (
                    <option key={pet.id} value={pet.id}>{pet.name}</option>
                  ))}
                </Select>
              ) : pets.data?.items.length ? (
                <div className="rounded-2xl border border-dashed border-amber-200 bg-amber-50 p-5 text-center">
                  <p className="text-sm font-bold text-amber-800">همه حیوانات ثبت‌شده غیرفعال هستند</p>
                  <p className="mt-1 text-xs leading-6 text-amber-700">برای رزرو جدید باید مدیر سیستم یکی از حیوانات را دوباره فعال کند.</p>
                  <Link to="/dashboard/pets" className="mt-3 inline-block text-xs font-bold text-emerald-700 underline">مشاهده حیوانات</Link>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#dce7d7] bg-[#f8faf6] p-5 text-center">
                  <div className="text-3xl">🐶</div>
                  <p className="mt-2 text-sm font-bold text-[#405644]">هنوز حیوانی ثبت نکرده‌ای</p>
                  <p className="mt-1 text-xs leading-6 text-slate-500">برای ادامه رزرو، ابتدا مشخصات حیوان خانگی‌ات را اضافه کن.</p>
                  <Link to="/dashboard/pets/new"><Button size="sm" className="mt-3">ثبت اولین حیوان</Button></Link>
                </div>
              )}
            </section>

            <div className="border-t border-[#edf0e9]" />

            {isStay ? (
              <section>
                <h3 className="mb-3 text-sm font-extrabold text-[#405644]">۲. انتخاب بازه اقامت</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <JalaliDatePicker
                    label="تاریخ ورود"
                    value={startDate}
                    min={todayISO()}
                    onChange={(value) => {
                      setStartDate(value);
                      if (endDate && value >= endDate) setEndDate("");
                    }}
                  />
                  <JalaliDatePicker
                    label="تاریخ خروج"
                    value={endDate}
                    min={startDate ? addDays(startDate, 1) : addDays(todayISO(), 1)}
                    onChange={setEndDate}
                  />
                </div>

                {validStayDates && (
                  <div className="mt-4 rounded-2xl bg-[#f6f8f3] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-slate-500">مدت اقامت</span>
                      <b className="text-[#405644]">{new Intl.NumberFormat("fa-IR").format(nights)} شب</b>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#e7ede2] pt-3 text-sm">
                      <span className="text-slate-500">هزینه کل اقامت</span>
                      <b className="text-lg text-[#52734f]">{formatPrice(totalPrice)}</b>
                    </div>
                  </div>
                )}

                {validStayDates && (
                  <div className="mt-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h4 className="text-sm font-bold text-[#405644]">بررسی ظرفیت روزانه</h4>
                      {availability.isLoading && <span className="text-xs text-slate-400">در حال بررسی…</span>}
                    </div>
                    {availability.isError ? (
                      <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">بررسی ظرفیت ممکن نشد. دوباره تلاش کن.</p>
                    ) : availability.data ? (
                      <>
                        <div className={`mb-3 rounded-xl p-3 text-sm ${stayAvailable ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`}>
                          {stayAvailable
                            ? "ظرفیت برای تمام روزهای این بازه موجود است."
                            : "در یک یا چند روز از بازه انتخاب‌شده ظرفیت کافی وجود ندارد."}
                        </div>
                        {!!availability.data.daily_capacities?.length && (
                          <div className="space-y-2">
                            {availability.data.daily_capacities.map((item) => (
                              <div key={item.date} className="flex items-center justify-between gap-3 rounded-xl border border-[#edf0e9] px-3 py-2.5 text-xs">
                                <span className="font-semibold text-slate-600">{new Intl.DateTimeFormat("fa-IR").format(new Date(`${item.date}T00:00:00`))}</span>
                                <span className={item.is_available ? "font-bold text-emerald-700" : "font-bold text-rose-600"}>
                                  {item.reserved_count} از {item.capacity} · {item.is_available ? "موجود" : "تکمیل"}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    ) : null}
                  </div>
                )}
              </section>
            ) : (
              <section>
                <h3 className="mb-3 text-sm font-extrabold text-[#405644]">۲. انتخاب تاریخ و ساعت</h3>
                <JalaliDatePicker
                  label="تاریخ مراجعه"
                  value={date}
                  min={todayISO()}
                  onChange={(value) => {
                    setDate(value);
                    setSlot("");
                  }}
                />

                <div className="mt-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-[#405644]">ساعت‌های قابل رزرو</h4>
                    {date && availability.isLoading && <span className="text-xs text-slate-400">در حال بررسی…</span>}
                  </div>

                  {!date ? (
                    <div className="rounded-xl bg-[#f7f8f4] p-4 text-center text-sm text-slate-500">برای مشاهده ساعت‌های آزاد، ابتدا تاریخ مراجعه را انتخاب کن.</div>
                  ) : availability.isLoading ? (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {Array.from({ length: 8 }).map((_, index) => <div key={index} className="h-10 animate-pulse rounded-xl bg-slate-100" />)}
                    </div>
                  ) : availability.isError ? (
                    <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">دریافت ساعت‌های آزاد ممکن نشد. تاریخ را دوباره انتخاب کن.</p>
                  ) : availability.data?.slots.filter((item) => item.is_available).length ? (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {availability.data.slots.filter((item) => item.is_available).map((item) => (
                        <button
                          type="button"
                          key={item.start_time}
                          aria-pressed={slot === item.start_time}
                          onClick={() => setSlot(item.start_time)}
                          className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${slot === item.start_time
                            ? "border-[#52734f] bg-[#eaf1e6] text-[#36563a] shadow-sm"
                            : "border-[#e8eee3] bg-white text-slate-600 hover:border-[#a9c09f] hover:bg-[#fafbf8]"}`}
                        >
                          {item.start_time}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#f7f8f4] p-4 text-center text-sm text-slate-500">برای این تاریخ ساعت آزادی پیدا نشد. روز دیگری را امتحان کن.</div>
                  )}
                </div>
              </section>
            )}

            <div className="border-t border-[#edf0e9]" />
            <Button
              loading={busy}
              size="lg"
              className="w-full !rounded-2xl !py-4"
              disabled={
                !petId
                || pets.isLoading
                || pets.isError
                || (isStay
                  ? !validStayDates || !stayAvailable || availability.isLoading || availability.isError
                  : !slot || !date || availability.isLoading || availability.isError)
              }
              onClick={submit}
            >
              ثبت رزرو و ادامه پرداخت
              <span aria-hidden="true">←</span>
            </Button>
            <p className="text-center text-xs leading-6 text-slate-400">پس از ثبت رزرو، ۱۵ دقیقه برای تکمیل فرایند پرداخت فرصت خواهی داشت.</p>
          </div>
        </Card>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <Card className="!overflow-hidden !rounded-[1.8rem] !border-[#e9eee5] !p-0">
            <div className="relative h-48 overflow-hidden bg-[#e8eee3]">
              <img
                src={centerPhoto}
                alt={`تصویر ${centerData.name}`}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = getCenterFallbackPhoto(centerData.type, centerData.id);
                }}
                className="h-full w-full object-cover"
              />
              <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#52734f] shadow-sm">
                {centerTypeIcon(centerData.type)} {centerTypeLabel(centerData.type)}
              </span>
            </div>
            <div className="p-5">
              <p className="text-xs font-bold text-[#78936e]">مرکز انتخاب‌شده</p>
              <h2 className="mt-2 text-xl font-black text-[#304a35]">{centerData.name}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{centerData.city} · {centerData.address_text}</p>
              <Link to={`/centers/${centerId}`} className="mt-3 inline-flex text-xs font-bold text-[#52734f] hover:underline">مشاهده صفحه مرکز ←</Link>
            </div>
          </Card>

          <Card className="!rounded-[1.8rem] !border-[#e9eee5] !p-5">
            <div className="flex items-start gap-4">
              {service.photo_url ? (
                <img
                  src={getMediaUrl(service.photo_url)}
                  alt={`تصویر خدمت ${service.name}`}
                  onError={(event) => { event.currentTarget.style.display = "none"; }}
                  className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#edf3e9] text-3xl">🐾</div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#78936e]">خدمت انتخاب‌شده</p>
                <h3 className="mt-1 font-extrabold text-[#304a35]">{service.name}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">{service.description || "جزئیات بیشتری برای این خدمت ثبت نشده است."}</p>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-[#edf0e9] pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">هزینه {isStay ? "هر شب" : "خدمت"}</span>
                <b className="text-[#405644]">{formatPrice(service.price)}</b>
              </div>
              {isStay && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">تعداد شب</span>
                  <b className="text-[#405644]">{nights ? new Intl.NumberFormat("fa-IR").format(nights) : "—"}</b>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 border-t border-[#edf0e9] pt-3">
                <span className="font-bold text-[#405644]">مبلغ برآوردی</span>
                <b className="text-lg font-black text-[#52734f]">{formatPrice(totalPrice)}</b>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-400">مبلغ نهایی و گزینه‌های پرداخت در مرحله بعد نمایش داده می‌شود.</p>
          </Card>

          <div className="rounded-2xl border border-[#e8eee3] bg-[#f3f6ef] p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#405644]"><span>🔒</span> رزرو مطمئن در پتینو</div>
            <p className="mt-2 text-xs leading-6 text-slate-500">ظرفیت و زمان انتخاب‌شده هنگام ثبت رزرو دوباره در سرور بررسی می‌شود؛ نمایش ساعت آزاد به‌تنهایی به معنی قطعی شدن رزرو نیست.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}

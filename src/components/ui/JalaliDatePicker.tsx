import { useMemo, useState } from "react";

type Props = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  placeholder?: string;
};

const persianParts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC",
});
const persianLabel = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
});
const monthLabel = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric", month: "long", timeZone: "UTC",
});
const weekdays = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

function parts(date: Date) {
  const values = Object.fromEntries(persianParts.formatToParts(date).map((part) => [part.type, part.value]));
  return { year: Number(values.year), month: Number(values.month), day: Number(values.day) };
}
function fromISO(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}
function toISO(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}
function jalaliMonthStart(year: number, month: number) {
  const approximate = new Date(Date.UTC(year + 621, 2, 20 + (month - 1) * 31));
  for (let offset = -8; offset <= 8; offset += 1) {
    const candidate = new Date(approximate);
    candidate.setUTCDate(candidate.getUTCDate() + offset);
    const value = parts(candidate);
    if (value.year === year && value.month === month && value.day === 1) return candidate;
  }
  return approximate;
}
function shiftMonth(year: number, month: number, amount: number) {
  const index = year * 12 + month - 1 + amount;
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 + 1 };
}
function format(value: string) {
  return value ? persianLabel.format(fromISO(value)) : "";
}

export function JalaliDatePicker({ label, value, onChange, min, max, disabled, placeholder = "انتخاب تاریخ" }: Props) {
  const [open, setOpen] = useState(false);
  const initial = value ? parts(fromISO(value)) : parts(new Date());
  const [visible, setVisible] = useState({ year: initial.year, month: initial.month });
  const start = useMemo(() => jalaliMonthStart(visible.year, visible.month), [visible.year, visible.month]);
  const days = useMemo(() => {
    const result: Date[] = [];
    for (let i = 0; i < 32; i += 1) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + i);
      const p = parts(date);
      if (p.year !== visible.year || p.month !== visible.month) break;
      result.push(date);
    }
    return result;
  }, [start, visible.year, visible.month]);
  const offset = (start.getUTCDay() + 1) % 7;
  const minTime = min ? fromISO(min).getTime() : Number.NEGATIVE_INFINITY;
  const maxTime = max ? fromISO(max).getTime() : Number.POSITIVE_INFINITY;
  const move = (amount: number) => setVisible((current) => shiftMonth(current.year, current.month, amount));

  return <div className={`relative space-y-1.5 ${open ? "z-50" : "z-0"}`}>
    {label && <label className="block text-sm font-semibold text-slate-700">{label}</label>}
    <button type="button" disabled={disabled} onClick={() => { if (value) { const p = parts(fromISO(value)); setVisible({ year: p.year, month: p.month }); } setOpen((current) => !current); }} className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-right text-sm disabled:cursor-not-allowed disabled:opacity-50">
      <span className={value ? "text-slate-800" : "text-slate-400"}>{value ? format(value) : placeholder}</span><span aria-hidden="true">▦</span>
    </button>
    {open && <>
      <button type="button" aria-label="بستن تقویم" className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
      <div className="absolute right-0 z-40 mt-2 w-[min(320px,90vw)] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <button type="button" onClick={() => move(1)} className="rounded-lg px-3 py-1 text-lg text-slate-600 hover:bg-slate-100" aria-label="ماه بعد">‹</button>
          <b className="text-sm">{monthLabel.format(start)}</b>
          <button type="button" onClick={() => move(-1)} className="rounded-lg px-3 py-1 text-lg text-slate-600 hover:bg-slate-100" aria-label="ماه قبل">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">{weekdays.map((day) => <span key={day} className="py-1 text-[10px] font-semibold text-slate-400">{day.slice(0, 1)}</span>)}
          {Array.from({ length: offset }, (_, index) => <span key={`empty-${index}`} />)}
          {days.map((day) => {
            const iso = toISO(day);
            const timestamp = day.getTime();
            const unavailable = timestamp < minTime || timestamp > maxTime;
            const selected = iso === value;
            return <button key={iso} type="button" disabled={unavailable} onClick={() => { onChange(iso); setOpen(false); }} className={`rounded-lg py-2 text-xs transition ${selected ? "bg-emerald-700 font-bold text-white" : unavailable ? "cursor-not-allowed text-slate-200" : "text-slate-700 hover:bg-emerald-50"}`}>{new Intl.NumberFormat("fa-IR").format(parts(day).day)}</button>;
          })}
        </div>
        <div className="mt-3 flex justify-between border-t border-slate-100 pt-2"><button type="button" onClick={() => { onChange(""); setOpen(false); }} className="text-xs text-slate-500">پاک‌کردن</button><button type="button" onClick={() => setOpen(false)} className="text-xs font-semibold text-emerald-700">بستن</button></div>
      </div>
    </>}
  </div>;
}

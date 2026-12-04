import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import type { WorkingHour } from "../../types";
import { Button, Card, Checkbox, EmptyState, Input, SectionTitle } from "../../components/ui";
import { useToast } from "../../hooks/useToast";
const days = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const defaults = (): WorkingHour[] => days.map((_, day) => ({ day_of_week: day as WorkingHour["day_of_week"], open_time: "09:00", close_time: "18:00", is_closed: day === 6 }));
export default function WorkingHoursPage() {
  const qc = useQueryClient(); const toast = useToast(); const query = useQuery({ queryKey: ["working-hours"], queryFn: async () => (await centerAdminApi.workingHours()).data }); const [rows, setRows] = useState<WorkingHour[]>(defaults());
  useEffect(() => { if (query.data) setRows(defaults().map(d => query.data.items.find(x => x.day_of_week === d.day_of_week) || d)); }, [query.data]);
  const save = useMutation({ mutationFn: () => centerAdminApi.updateWorkingHours(rows), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["working-hours"] }); toast.show("ساعات کاری ذخیره شد.", "success"); }, onError: () => toast.show("ذخیره ساعات کاری انجام نشد.", "error") });
  const update = (day: number, patch: Partial<WorkingHour>) => setRows(current => current.map(r => r.day_of_week === day ? { ...r, ...patch } : r));
  return <><SectionTitle title="ساعات کاری" description="برنامه هفتگی فعالیت مرکز را تنظیم کن." action={<Button onClick={() => save.mutate()} loading={save.isPending}>ذخیره تغییرات</Button>} />
    {query.isLoading ? <p>در حال دریافت…</p> : query.isError ? <EmptyState title="دریافت ساعات کاری ممکن نشد" description="اتصال سرور را بررسی کن." /> : <Card><div className="space-y-4">{rows.map(row => <div key={row.day_of_week} className="grid items-center gap-3 border-b border-slate-100 pb-4 last:border-0 sm:grid-cols-[100px_1fr_1fr_110px]"><b>{days[row.day_of_week]}</b><label className="space-y-1 text-xs text-slate-500">شروع فعالیت<Input type="time" value={row.open_time} disabled={row.is_closed} onChange={e => update(row.day_of_week, { open_time: e.target.value })} /></label><label className="space-y-1 text-xs text-slate-500">پایان فعالیت<Input type="time" value={row.close_time} disabled={row.is_closed} onChange={e => update(row.day_of_week, { close_time: e.target.value })} /></label><Checkbox label="تعطیل" checked={row.is_closed} onChange={e => update(row.day_of_week, { is_closed: e.target.checked })} /></div>)}</div><div className="mt-5 flex justify-end"><Button onClick={() => save.mutate()} loading={save.isPending}>ذخیره ساعات کاری</Button></div></Card>}
  </>;
}

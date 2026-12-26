import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { centerAdminApi } from "../../api/center-admin";
import type { CenterType, CreateCenterRequest } from "../../types";
import { Badge, Button, Card, EmptyState, Input, SectionTitle, Select, Textarea } from "../../components/ui";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../auth/AuthContext";

const initial: CreateCenterRequest = { type: "vet", name: "", description: "", phone: "", address_text: "", city: "" };
const statusText: Record<string, string> = { draft: "پیش‌نویس", pending_review: "در انتظار بررسی", approved: "تأییدشده", rejected: "ردشده" };
export default function CenterEditPage() {
  const qc = useQueryClient(); const toast = useToast(); const { user } = useAuth();
  const query = useQuery({ queryKey: ["my-center"], queryFn: async () => (await centerAdminApi.center()).data, retry: false });
  const [form, setForm] = useState<CreateCenterRequest>(initial);
  const [documents, setDocuments] = useState<Record<string, File | null>>({ license: null, identity: null });
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (query.data) {
      setForm({ type: query.data.type, name: query.data.name, description: query.data.description, phone: query.data.phone, address_text: query.data.address_text, city: query.data.city });
    } else if (user?.center_type) {
      setForm((current) => ({ ...current, type: user.center_type! }));
    }
  }, [query.data, user?.center_type]);
  const save = useMutation({ mutationFn: async () => query.data ? centerAdminApi.updateCenter(form) : centerAdminApi.createCenter(form), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["my-center"] }); toast.show("اطلاعات مرکز ذخیره شد.", "success"); }, onError: () => toast.show("ذخیره اطلاعات مرکز انجام نشد.", "error") });
  const upload = async (type: string) => { const file = documents[type]; if (!file) return; setUploading(true); try { await centerAdminApi.uploadDocument(file, type); setDocuments(s => ({ ...s, [type]: null })); await qc.invalidateQueries({ queryKey: ["my-center"] }); toast.show("مدرک با موفقیت بارگذاری شد.", "success"); } catch { toast.show("بارگذاری مدرک انجام نشد.", "error"); } finally { setUploading(false); } };
  const submitReview = async () => { try { await centerAdminApi.submit(); await qc.invalidateQueries({ queryKey: ["my-center"] }); toast.show("درخواست بررسی برای مرکز ثبت شد.", "success"); } catch { toast.show("ارسال درخواست بررسی انجام نشد. ابتدا اطلاعات و مدارک لازم را تکمیل کن.", "error"); } };
  const set = (key: keyof CreateCenterRequest, value: string) => setForm(s => ({ ...s, [key]: value }));
  if (query.isLoading) return <p className="py-10 text-center text-slate-500">در حال دریافت اطلاعات مرکز…</p>;
  if (query.isError && (query.error as { response?: { status?: number } })?.response?.status !== 404) return <EmptyState title="دریافت اطلاعات مرکز ممکن نشد" description="اتصال سرور یا دسترسی حساب را بررسی کن و دوباره تلاش کن." />;
  const canEdit = true;
  return <>
    <SectionTitle title="اطلاعات مرکز" description="مشخصات مرکز را ثبت کن، مدارک را بارگذاری کن و برای بررسی ارسال کن." action={query.data && <Badge tone={query.data.status === "approved" ? "green" : query.data.status === "rejected" ? "red" : "yellow"}>{statusText[query.data.status] || query.data.status}</Badge>} />
    <Card className="max-w-3xl">
      {query.data?.rejection_reason && <div className="mb-5 rounded-xl bg-rose-50 p-4 text-sm leading-7 text-rose-700">دلیل رد درخواست: {query.data.rejection_reason}</div>}
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
        <Select label="نوع مرکز" value={form.type} disabled onChange={e => set("type", e.target.value as CenterType)}><option value="vet">کلینیک دامپزشکی</option><option value="grooming">آرایش و پیرایش حیوانات</option><option value="boarding">اقامت حیوانات</option><option value="daycare">نگهداری روزانه</option></Select>
        <Input label="نام مرکز" required value={form.name} disabled={!canEdit} onChange={e => set("name", e.target.value)} />
        <Input label="شماره تماس" required value={form.phone} disabled={!canEdit} onChange={e => set("phone", e.target.value)} />
        <Input label="شهر" required value={form.city} disabled={!canEdit} onChange={e => set("city", e.target.value)} />
        <div className="sm:col-span-2"><Input label="نشانی کامل" required value={form.address_text} disabled={!canEdit} onChange={e => set("address_text", e.target.value)} /></div>
        <div className="sm:col-span-2"><Textarea label="درباره مرکز" rows={4} value={form.description} disabled={!canEdit} onChange={e => set("description", e.target.value)} /></div>
        {canEdit && <div className="flex flex-wrap gap-2 sm:col-span-2"><Button type="submit" loading={save.isPending}>ذخیره اطلاعات مرکز</Button>{query.data && <Button type="button" variant="secondary" onClick={submitReview}>ارسال برای بررسی</Button>}</div>}
      </form>
    </Card>
    {query.data && <Card className="mt-5 max-w-3xl"><h2 className="mb-2 font-bold">مدارک مرکز</h2><p className="mb-4 text-sm text-slate-500">مدارک موردنیاز را انتخاب و جداگانه بارگذاری کن.</p>
      <div className="space-y-4">{[{ key: "license", label: "مجوز فعالیت" }, { key: "identity", label: "مدرک هویتی / مالکیت" }].map(doc => <div key={doc.key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><b className="text-sm">{doc.label}</b><p className="mt-1 text-xs text-slate-500">{query.data?.documents.filter(d => d.doc_type === doc.key).length ? "مدرک بارگذاری شده است" : "هنوز مدرکی ثبت نشده"}</p></div><div className="flex flex-wrap items-center gap-2"><input type="file" accept=".pdf,.jpg,.jpeg,.png" disabled={!canEdit || uploading} onChange={e => setDocuments(s => ({ ...s, [doc.key]: e.target.files?.[0] || null }))} className="max-w-[210px] text-xs"/><Button size="sm" disabled={!canEdit || !documents[doc.key] || uploading} onClick={() => upload(doc.key)}>بارگذاری</Button></div></div>)}</div>
      {query.data.documents.length > 0 && <div className="mt-4 space-y-2">{query.data.documents.map(doc => <a key={doc.id} href={doc.file_url} target="_blank" rel="noreferrer" className="block text-sm text-emerald-700 underline">مشاهده مدرک {doc.doc_type} · {new Date(doc.uploaded_at).toLocaleDateString("fa-IR")}</a>)}</div>}
    </Card>}
  </>;
}

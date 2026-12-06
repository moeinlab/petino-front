import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin";
import type { AdminCenterPatch, CenterType } from "../../types";
import { Button, Card, EmptyState, Input, SectionTitle, Select, Textarea } from "../../components/ui";
import { useToast } from "../../hooks/useToast";

const empty: Required<Pick<AdminCenterPatch, "type" | "name" | "description" | "phone" | "address_text" | "city">> = {
  type: "vet",
  name: "",
  description: "",
  phone: "",
  address_text: "",
  city: "",
};

function getErrorMessage(error: unknown) {
  const response = (error as { response?: { data?: { detail?: unknown } } })?.response;
  const detail = response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) return `ذخیره انجام نشد: ${detail}`;
  if (Array.isArray(detail)) return "اطلاعات واردشده با قوانین سرور مطابقت ندارد. موارد فرم را بررسی کن.";
  return "ذخیره اطلاعات مرکز انجام نشد. اتصال سرور و دسترسی ادمین را بررسی کن.";
}

export default function AdminCenterFormPage() {
  const { id } = useParams();
  const centerId = Number(id);
  const editing = Number.isInteger(centerId) && centerId > 0;
  const navigate = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);

  const centerQuery = useQuery({
    queryKey: ["admin-center", centerId],
    queryFn: async () => (await adminApi.getCenterById(centerId)).data,
    enabled: editing,
  });

  useEffect(() => {
    if (!centerQuery.data) return;
    setForm({
      type: centerQuery.data.type as CenterType,
      name: centerQuery.data.name ?? "",
      description: centerQuery.data.description ?? "",
      phone: centerQuery.data.phone ?? "",
      address_text: centerQuery.data.address_text ?? "",
      city: centerQuery.data.city ?? "",
    });
  }, [centerQuery.data]);

  const save = useMutation({
    mutationFn: () => {
      // Send only fields accepted by AdminCenterPatch. In particular, owner_id
      // is immutable through this endpoint and must never be included.
      const payload: AdminCenterPatch = {
        type: form.type,
        name: form.name.trim(),
        description: form.description,
        phone: form.phone.trim(),
        address_text: form.address_text.trim(),
        city: form.city.trim(),
      };
      return adminApi.updateCenter(centerId, payload);
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-centers"] }),
        qc.invalidateQueries({ queryKey: ["admin-center", centerId] }),
      ]);
      toast.show("تغییرات مرکز با موفقیت ذخیره شد.", "success");
      navigate("/dashboard/centers");
    },
    onError: (error) => toast.show(getErrorMessage(error), "error"),
  });

  const set = (key: keyof typeof empty, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  if (!editing) {
    return <EmptyState title="شناسه مرکز نامعتبر است" description="برای ویرایش، مرکز را از فهرست مراکز انتخاب کن." />;
  }
  if (centerQuery.isLoading) return <p>در حال دریافت اطلاعات مرکز…</p>;
  if (centerQuery.isError || !centerQuery.data) {
    return <EmptyState title="مرکز پیدا نشد" description="دریافت اطلاعات مرکز ممکن نشد. دوباره تلاش کن یا به فهرست مراکز برگرد." />;
  }

  return <>
    <SectionTitle title="ویرایش مرکز" description="اطلاعات مرکز را اصلاح و ذخیره کن." />
    <Card className="max-w-3xl">
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="نام مرکز" required maxLength={160} value={form.name} onChange={(event) => set("name", event.target.value)} />
          <Select label="نوع مرکز" value={form.type} onChange={(event) => set("type", event.target.value)}>
            <option value="vet">دامپزشکی</option>
            <option value="grooming">آرایشگاه حیوانات</option>
            <option value="boarding">اقامت حیوانات</option>
            <option value="daycare">نگهداری روزانه</option>
          </Select>
          <Input label="شماره تماس" required maxLength={40} value={form.phone} onChange={(event) => set("phone", event.target.value)} />
          <Input label="شهر" required maxLength={100} value={form.city} onChange={(event) => set("city", event.target.value)} />
        </div>
        <Input label="نشانی" required value={form.address_text} onChange={(event) => set("address_text", event.target.value)} />
        <Textarea label="توضیحات" rows={4} value={form.description} onChange={(event) => set("description", event.target.value)} />
        <div className="flex justify-end gap-2">
          <Link to="/dashboard/centers"><Button type="button" variant="ghost">بازگشت</Button></Link>
          <Button type="submit" loading={save.isPending} disabled={!form.name.trim() || !form.phone.trim() || !form.city.trim() || !form.address_text.trim()}>
            ذخیره تغییرات
          </Button>
        </div>
      </form>
    </Card>
  </>;
}

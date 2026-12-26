import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { reservationsApi } from "../../api/reservations";
import { Badge, Button, Card, Radio, SectionTitle } from "../../components/ui";
import { formatDate, formatDateTime, formatPrice } from "../../lib/formatters";

export default function PayPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({ queryKey: ["reservation", id], queryFn: async () => (await reservationsApi.get(id)).data, enabled: !!id });
  const [paymentType, setPaymentType] = useState<"full" | "prepayment">("prepayment");
  const pay = async () => {
    const { data: payment } = await reservationsApi.pay(id, paymentType);
    navigate(payment.payment_url);
  };
  if (isLoading) return <p>در حال بارگذاری...</p>;
  if (isError || !data) return <p>اطلاعات رزرو دریافت نشد.</p>;
  const payableAmount = paymentType === "full" ? data.total_price : data.prepayment_amount;
  const reservationDate = data.start_date && data.end_date
    ? `${formatDate(data.start_date)} تا ${formatDate(data.end_date)}`
    : data.slot_start ? formatDateTime(data.slot_start) : "—";
  return <>
    <SectionTitle title="پرداخت رزرو" description="نوع پرداخت را انتخاب کن و سپس به درگاه پرداخت برو." />
    <Card className="max-w-xl">
      <div className="mb-5 flex items-center justify-between"><span className="font-bold">رزرو شماره {data.id}</span><Badge tone="yellow">در انتظار پرداخت</Badge></div>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">مرکز</span><b>{data.center.name}</b></div>
        <div className="flex justify-between"><span className="text-slate-500">{data.start_date ? "بازه اقامت / نگهداری" : "زمان نوبت"}</span><b>{reservationDate}</b></div>
        <div className="flex justify-between"><span className="text-slate-500">مبلغ کل</span><b>{formatPrice(data.total_price)}</b></div>
        <div className="border-t border-slate-100 pt-4">
          <p className="mb-3 font-semibold">نوع پرداخت</p>
          <div className="flex flex-wrap gap-5">
            <Radio name="paymentType" value="full" checked={paymentType === "full"} onChange={() => setPaymentType("full")} label="پرداخت کامل" />
            <Radio name="paymentType" value="prepayment" checked={paymentType === "prepayment"} onChange={() => setPaymentType("prepayment")} label="پرداخت پیش‌پرداخت" />
          </div>
        </div>
        <div className="flex justify-between border-t border-slate-100 pt-4 text-base"><span>مبلغ قابل پرداخت</span><b className="text-emerald-700">{formatPrice(payableAmount)}</b></div>
      </div>
      <Button className="mt-6 w-full" onClick={pay}>رفتن به درگاه آزمایشی</Button>
      <Link to="/dashboard/reservations" className="mt-4 block text-center text-sm text-slate-500">بازگشت به رزروها</Link>
    </Card>
  </>;
}

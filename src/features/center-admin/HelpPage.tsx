import { Card, SectionTitle } from "../../components/ui";

const requirements = [
  { title: "پروفایل شخصی مدیر مرکز", body: "نام و نام خانوادگی، نام کاربری، ایمیل و شماره تماس باید در بخش پروفایل ثبت شده باشند." },
  { title: "مشخصات مرکز", body: "نام مرکز، نوع، توضیحات، شماره تماس، شهر و نشانی کامل را ثبت و ذخیره کن." },
  { title: "ساعات کاری", body: "حداقل یک روز را به‌عنوان روز کاری باز کن و ساعت شروع و پایان معتبر برای آن وارد کن. روزهای تعطیل رسمی را به‌صورت تعطیل ثبت کن؛ سامانه فعلاً تقویم خودکار تعطیلات رسمی ندارد." },
  { title: "حداقل یک خدمت فعال", body: "حداقل یک خدمت متناسب با نوع مرکز ایجاد کن و مطمئن شو وضعیت آن فعال است." },
  { title: "مدارک مرکز", body: "مجوز فعالیت و مدرک هویتی / مالکیت را بارگذاری کن. فایل‌های PDF، JPG و PNG پشتیبانی می‌شوند." },
];

export default function HelpPage() {
  return <>
    <SectionTitle title="راهنمای فعال‌سازی مرکز" description="برای ارسال مرکز به بررسی مدیر سیستم، موارد زیر باید کامل باشند." />
    <div className="max-w-3xl space-y-3">
      {requirements.map((item, index) => <Card key={item.title}>
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-700">{index + 1}</span>
          <div><h3 className="font-bold text-slate-800">{item.title}</h3><p className="mt-1 text-sm leading-7 text-slate-600">{item.body}</p></div>
        </div>
      </Card>)}
      <Card><h3 className="font-bold text-slate-800">بعد از ارسال درخواست چه اتفاقی می‌افتد؟</h3><p className="mt-2 text-sm leading-7 text-slate-600">درخواست و اطلاعات مرکز، خدمات، پروفایل مدیر و مدارک توسط مدیر سیستم بررسی می‌شود. در صورت تأیید، مرکز در فهرست عمومی نمایش داده می‌شود. اگر درخواست رد شود، دلیل رد در صفحه اطلاعات مرکز نمایش داده می‌شود؛ موارد اعلام‌شده را اصلاح کن و دوباره درخواست بده.</p></Card>
    </div>
  </>;
}
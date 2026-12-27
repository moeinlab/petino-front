import { Link } from "react-router-dom";
import { Button, Card } from "../../components/ui";

const services = [
  {
    title: "دامپزشکی",
    description: "مراقبت و بررسی سلامت دوست کوچولوت",
    image: "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=900&q=85",
    alt: "سگ در حال معاینه دامپزشکی",
  },
  {
    title: "آرایش و پیرایش",
    description: "رسیدگی حرفه‌ای و تمیزی بیشتر",
    image: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=85",
    alt: "سگ پس از آرایش و پیرایش",
  },
  {
    title: "مهد حیوانات",
    description: "بازی و سرگرمی در محیطی امن",
    image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=85",
    alt: "دو سگ در حال بازی",
  },
  {
    title: "پانسیون",
    description: "اقامتی راحت وقتی کنارشان نیستی",
    image: "https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=900&q=85",
    alt: "سگ در محیطی آرام",
  },
];

const steps = [
  { number: "۰۱", title: "مرکز مناسب را پیدا کن", description: "مراکز خدماتی را بر اساس نوع خدمت و شهر بررسی کن." },
  { number: "۰۲", title: "خدمت و زمان را انتخاب کن", description: "جزئیات خدمت، حیوان خانگی و زمان مناسب را مشخص کن." },
  { number: "۰۳", title: "رزروت را ثبت کن", description: "پرداخت را انجام بده و وضعیت رزرو را در حساب خودت ببین." },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      <section className="pet-hero relative">
        <div className="container-page relative grid min-h-[650px] items-center gap-12 py-16 lg:grid-cols-[1fr_0.95fr] lg:py-20">
          <div className="relative z-10 animate-rise">
            <span className="eyebrow-pill">
              <span className="eyebrow-dot" />
              مراقبت بهتر برای همراهان کوچک ما
            </span>
            <h1 className="mt-7 max-w-2xl text-4xl font-black leading-[1.55] tracking-tight text-[#233b2d] sm:text-5xl lg:text-[3.6rem]">
              حال خوب پتت،
              <span className="block text-[#6d8b63]">از یک انتخاب خوب شروع می‌شه.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-9 text-[#68766a] sm:text-lg">
              مراکز دامپزشکی، آرایشگاه، مهد و پانسیون رو پیدا کن؛ خدماتشون رو ببین و با چند قدم ساده نوبت بگیر.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/centers">
                <Button size="lg" className="!rounded-2xl !bg-[#315b40] !px-7 !py-4 shadow-lg shadow-[#315b40]/15 hover:!-translate-y-0.5">
                  پیدا کردن مرکز
                  <span aria-hidden="true">←</span>
                </Button>
              </Link>
              <a href="#how-it-works" className="inline-flex items-center gap-2 rounded-2xl border border-[#dce4d8] bg-white/70 px-6 py-4 text-sm font-bold text-[#3d5945] transition hover:border-[#9db39a] hover:bg-white">
                چطور کار می‌کنه؟
                <span aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-9 gap-y-4 border-t border-[#dce4d8] pt-6">
              <div>
                <p className="text-lg font-extrabold text-[#315b40]">ساده و سریع</p>
                <p className="mt-1 text-xs text-[#7b887d]">رزرو در چند قدم</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#315b40]">مراکز تأییدشده</p>
                <p className="mt-1 text-xs text-[#7b887d]">انتخاب با اطمینان بیشتر</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#315b40]">همه‌چیز یک‌جا</p>
                <p className="mt-1 text-xs text-[#7b887d]">خدمات متنوع حیوانات</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px] animate-float">
            <div className="absolute -right-7 top-8 h-28 w-28 rounded-full bg-[#dce8d5] blur-2xl" />
            <div className="absolute -bottom-8 -left-7 h-36 w-36 rounded-full bg-[#eadfc9] blur-2xl" />
            <div className="relative rounded-[2.5rem] bg-[#dfe8d8] p-3 shadow-[0_30px_80px_rgba(54,82,57,0.14)]">
              <div className="relative overflow-hidden rounded-[2rem]">
                <img
                  src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=90"
                  alt="سگ گلدن رتریور در فضای باز"
                  className="h-[390px] w-full object-cover sm:h-[480px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1f3528]/45 via-transparent to-transparent" />
                <div className="absolute bottom-6 right-6 left-6 text-white">
                  <p className="text-sm font-semibold text-white/80">برای دوست همیشگی‌ات</p>
                  <p className="mt-1 text-2xl font-black">مراقبتی که خیال تو رو راحت می‌کنه.</p>
                </div>
              </div>
            </div>
            <div className="absolute -right-5 top-14 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-xl shadow-[#314c35]/10 sm:-right-9">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3e9] text-xl">♡</span>
                <div>
                  <p className="text-sm font-extrabold text-[#304a36]">اولویت ما</p>
                  <p className="mt-0.5 text-xs text-[#879187]">سلامتی و شادی پتت</p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 left-2 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-xl shadow-[#314c35]/10 sm:-left-8">
              <p className="text-xs text-[#879187]">یک تجربه ساده‌تر</p>
              <p className="mt-1 text-sm font-extrabold text-[#304a36]">از جست‌وجو تا رزرو آنلاین</p>
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full border border-[#dce5d8]" />
      </section>

      <section className="container-page py-20 sm:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-kicker">خدمات پتینو</p>
            <h2 className="section-heading mt-3">برای هر نیازی، یک انتخاب خوب</h2>
            <p className="mt-3 max-w-xl text-sm leading-8 text-[#788379]">خدمات مورد نیاز حیوان خانگی‌ات رو پیدا کن و مراکز مختلف رو بررسی کن.</p>
          </div>
          <Link to="/centers" className="inline-flex items-center gap-2 text-sm font-extrabold text-[#52734f] transition hover:gap-3">
            دیدن همه مراکز <span aria-hidden="true">←</span>
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <Link to="/centers" key={service.title} className="service-card group" style={{ animationDelay: (index * 90) + "ms" }}>
              <div className="overflow-hidden rounded-[1.35rem]">
                <img src={service.image} alt={service.alt} loading="lazy" className="h-48 w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="px-1 pb-1 pt-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-[#304535]">{service.title}</h3>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf3e9] text-[#52734f] transition group-hover:bg-[#315b40] group-hover:text-white">←</span>
                </div>
                <p className="mt-2 text-xs leading-6 text-[#879187]">{service.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="bg-[#f0f3eb] py-20 sm:py-24">
        <div className="container-page">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="section-kicker">شروعی ساده</p>
            <h2 className="section-heading mt-3">رزرو خدمات، فقط در سه قدم</h2>
            <p className="mt-3 text-sm leading-8 text-[#788379]">بدون تماس‌های وقت‌گیر، خدمت مناسب پتت رو پیدا کن و نوبتش رو ثبت کن.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <Card key={step.number} className="step-card !rounded-[1.7rem] !border-[#e8ede4] !p-7 !shadow-none">
                <div className="flex items-center justify-between">
                  <span className="text-4xl font-black text-[#d5dfd0]">{step.number}</span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf0e5] text-xl text-[#557451]">
                    {index === 0 ? "⌕" : index === 1 ? "▦" : "♡"}
                  </span>
                </div>
                <h3 className="mt-7 text-lg font-extrabold text-[#304535]">{step.title}</h3>
                <p className="mt-3 text-sm leading-8 text-[#7d887e]">{step.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20 sm:py-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#294d36] px-7 py-12 text-white sm:px-12 sm:py-14">
          <div className="absolute -left-16 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -left-5 -top-12 h-44 w-44 rounded-full border border-white/10" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-bold text-[#c5d6bd]">یک قدم تا خیال راحت‌تر</p>
              <h2 className="mt-3 text-2xl font-black leading-relaxed sm:text-3xl">وقتشه مراقبت از پتت رو ساده‌تر کنی.</h2>
              <p className="mt-3 text-sm leading-8 text-white/70">مرکز مورد نظرت رو پیدا کن، خدماتش رو ببین و اولین رزروت رو ثبت کن.</p>
            </div>
            <Link to="/centers" className="shrink-0">
              <Button size="lg" className="!rounded-2xl !bg-[#f2f0e7] !text-[#294d36] hover:!bg-white">شروع جست‌وجو <span aria-hidden="true">←</span></Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

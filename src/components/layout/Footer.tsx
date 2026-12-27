import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer id="about" className="mt-8 bg-[#223f2d] py-12 text-white">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-9 sm:flex-row sm:items-center">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-2xl font-black">
              <span className="text-2xl">🐾</span>
              پتینو<span className="text-[#a9c49d]">.</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-8 text-[#d0ddce]/75">همراهی ساده‌تر برای پیدا کردن خدمات و مراقبت بهتر از حیوانات خانگی.</p>
          </div>
          <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-[#e0e9dd]/80">
            <Link className="transition hover:text-white" to="/centers">مراکز خدماتی</Link>
            <Link className="transition hover:text-white" to="/login">ورود</Link>
            <Link className="transition hover:text-white" to="/register">ثبت‌نام</Link>
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-6 text-xs text-[#d0ddce]/55 sm:flex-row sm:items-center sm:justify-between">
          <span>© تمامی حقوق برای پتینو محفوظ است.</span>
          <span>مراقبت بهتر، زندگی شادتر</span>
        </div>
      </div>
    </footer>
  );
}

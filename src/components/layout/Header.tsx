import { Link } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { Button } from "../ui";

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#e9eee5] bg-[#fbfaf6]/90 backdrop-blur-xl">
      <div className="container-page flex min-h-[76px] items-center justify-between gap-4">
        <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="صفحه اصلی پتینو">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#315b40] text-2xl text-white shadow-lg shadow-[#315b40]/15">🐾</span>
          <span className="text-[1.4rem] font-black tracking-tight text-[#263d2d]">پتینو<span className="text-[#83a078]">.</span></span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-semibold text-[#68766a] md:flex">
          <Link className="nav-link" to="/centers">مراکز خدماتی</Link>
          <a className="nav-link" href="/#how-it-works">راهنمای رزرو</a>
          <a className="nav-link" href="/#about">درباره پتینو</a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <Link to="/dashboard" className="hidden rounded-xl px-3 py-2 text-sm font-bold text-[#405c46] transition hover:bg-[#edf2e9] sm:block">پنل من</Link>
              <Button size="sm" variant="secondary" className="!rounded-xl !bg-[#edf2e9] !text-[#315b40]" onClick={logout}>خروج</Button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-bold text-[#526456] transition hover:bg-[#edf2e9]">ورود</Link>
              <Link to="/register">
                <Button size="sm" className="!rounded-xl !bg-[#315b40] !px-4 hover:!bg-[#254a33]">ثبت‌نام</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

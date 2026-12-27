import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { Button } from "../ui";
import { useQuery } from "@tanstack/react-query";
import { notificationsApi } from "../../api/notifications";

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const unread = useQuery({ queryKey: ["notification-unread-count"], queryFn: async () => (await notificationsApi.unreadCount()).data, staleTime: 30000 });
  const nav = useNavigate();
  const owner = [
    { to: "/dashboard", label: "نمای کلی", icon: "⌂" },
    { to: "/dashboard/pets", label: "حیوانات من", icon: "🐾" },
    { to: "/dashboard/reservations", label: "رزروهای من", icon: "▣" },
    { to: "/dashboard/notifications", label: "اعلان‌ها", icon: "♢" },
    { to: "/dashboard/profile", label: "پروفایل", icon: "◉" },
  ];
  const center = [
    { to: "/dashboard", label: "نمای کلی", icon: "⌂" },
    { to: "/dashboard/center", label: "اطلاعات مرکز", icon: "▦" },
    { to: "/dashboard/services", label: "خدمات", icon: "✚" },
    { to: "/dashboard/hours", label: "ساعات کاری", icon: "◷" },
    { to: "/dashboard/reservations", label: "رزروها", icon: "▣" },
    { to: "/dashboard/blocked-slots", label: "زمان‌های مسدود", icon: "⊘" },
    { to: "/dashboard/notifications", label: "اعلان‌ها", icon: "♢" },
    { to: "/dashboard/profile", label: "پروفایل", icon: "◉" },
  ];
  const admin = [
    { to: "/dashboard", label: "نمای کلی", icon: "⌂" },
    { to: "/dashboard/pending-centers", label: "بررسی درخواست‌ها", icon: "✓" },
    { to: "/dashboard/centers", label: "مدیریت مراکز", icon: "▦" },
    { to: "/dashboard/services", label: "مدیریت خدمات", icon: "✚" },
    { to: "/dashboard/users", label: "مدیریت کاربران", icon: "♙" },
    { to: "/dashboard/pets", label: "مدیریت حیوانات", icon: "🐾" },
    { to: "/dashboard/admin-reservations", label: "مدیریت رزروها", icon: "▣" },
    { to: "/dashboard/notifications", label: "اعلان‌ها", icon: "♢" },
    { to: "/dashboard/profile", label: "پروفایل", icon: "◉" },
  ];
  const centerLinks = user?.center_type === "boarding"
    ? [
        ...center.slice(0, 4),
        { to: "/dashboard/daily-capacities", label: "ظرفیت روزانه", icon: "▦" },
        ...center.slice(4).filter((link) => link.to !== "/dashboard/blocked-slots"),
      ]
    : center;
  const links = user?.role === "system_admin" ? admin : user?.role === "center_admin" ? centerLinks : owner;
  return <div className="min-h-screen bg-[#f7f8f5] md:flex">
    <aside className="hidden w-64 shrink-0 border-l border-slate-100 bg-white p-5 md:flex md:flex-col">
      <button onClick={() => nav("/")} className="mb-10 flex items-center gap-2 text-right"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-700 text-white">🐾</span><b className="text-xl">پتینو</b></button>
      <div className="mb-6 rounded-2xl bg-emerald-50 p-4"><p className="text-xs text-emerald-700">خوش آمدید</p><p className="mt-1 font-bold text-slate-800">{user?.full_name || "کاربر پتینو"}</p><p className="mt-1 text-xs text-slate-500">{user?.role === "system_admin" ? "مدیر سیستم" : user?.role === "center_admin" ? "مدیر مرکز" : "صاحب حیوان خانگی"}</p></div>
      <nav className="flex-1 space-y-1">{links.map((link) => <NavLink key={link.to} end={link.to === "/dashboard"} to={link.to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}><span>{link.icon}</span>{link.label}{link.to === "/dashboard/notifications" && (unread.data?.count ?? 0) > 0 && <span className="mr-auto rounded-full bg-rose-100 px-2 py-0.5 text-[10px] text-rose-700">{unread.data?.count}</span>}</NavLink>)}</nav>
      <Button variant="ghost" onClick={logout} className="mt-6 w-full">خروج از حساب</Button>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="flex h-16 items-center justify-between border-b border-slate-100 bg-white px-5 md:px-8"><div className="font-bold text-slate-800">پنل مدیریت پتینو</div><div className="flex items-center gap-3"><span className="hidden text-sm text-slate-500 sm:block">{user?.full_name}</span><button onClick={() => nav("/dashboard/profile")} className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-emerald-100 font-bold text-emerald-800">{user?.photo_url ? <img src={user.photo_url.startsWith("http") ? user.photo_url : `${(import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1").replace(/\\/api\\/v1$/, "")}${user.photo_url}`} alt={user.full_name} className="h-full w-full object-cover" /> : user?.full_name?.[0] || "پ"}</button></div></header>
      <main className="container-page py-8"><div className="mb-5 flex gap-2 overflow-x-auto md:hidden">{links.map((link) => <NavLink key={link.to} to={link.to} end={link.to === "/dashboard"} className={({ isActive }) => `whitespace-nowrap rounded-xl px-3 py-2 text-xs ${isActive ? "bg-emerald-700 text-white" : "bg-white text-slate-600"}`}>{link.label}</NavLink>)}</div><Outlet /></main>
    </div>
  </div>;
}

import { createBrowserRouter, Link } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import PublicLayout from "../components/layout/PublicLayout";
import DashboardLayout from "../components/layout/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import HomePage from "../features/centers/HomePage";
import CentersListPage from "../features/centers/CentersListPage";
import CenterDetailPage from "../features/centers/CenterDetailPage";
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import ProfilePage from "../features/auth/ProfilePage";
import PetsListPage from "../features/pets/PetsListPage";
import PetFormPage from "../features/pets/PetFormPage";
import MyReservationsPage from "../features/reservations/MyReservationsPage";
import CreateReservationPage from "../features/reservations/CreateReservationPage";
import PayPage from "../features/reservations/PayPage";
import MockGatewayPage from "../features/reservations/MockGatewayPage";
import CenterDashboardPage from "../features/center-admin/DashboardPage";
import CenterEditPage from "../features/center-admin/CenterEditPage";
import CenterServicesPage from "../features/center-admin/ServicesPage";
import WorkingHoursPage from "../features/center-admin/WorkingHoursPage";
import CenterReservationsPage from "../features/center-admin/ReservationsPage";
import DailyCapacitiesPage from "../features/center-admin/DailyCapacitiesPage";
import BlockedSlotsPage from "../features/center-admin/BlockedSlotsPage";
import NotificationsPage from "../features/notifications/NotificationsPage";
import PendingCentersPage from "../features/admin/PendingCentersPage";
import AdminCentersListPage from "../features/admin/AdminCentersListPage";
import AdminCenterFormPage from "../features/admin/AdminCenterFormPage";
import AdminServicesListPage from "../features/admin/AdminServicesListPage";
import AdminServiceFormPage from "../features/admin/AdminServiceFormPage";
import AdminUsersListPage from "../features/admin/AdminUsersListPage";
import AdminUserFormPage from "../features/admin/AdminUserFormPage";
import AdminPetsListPage from "../features/admin/AdminPetsListPage";
import AdminPetFormPage from "../features/admin/AdminPetFormPage";
import AdminReservationsListPage from "../features/admin/AdminReservationsListPage";
import AdminReservationDetailPage from "../features/admin/AdminReservationDetailPage";

function Forbidden() {
  return <div className="container-page py-24 text-center"><div className="text-6xl">🔒</div><h1 className="mt-5 text-2xl font-black">دسترسی ندارید</h1><p className="mt-2 text-slate-500">این بخش برای نقش کاربری شما در دسترس نیست.</p><Link className="mt-5 inline-block text-emerald-700" to="/">بازگشت به خانه</Link></div>;
}
function DashboardHome() {
  const { user } = useAuth();
  if (user?.role === "center_admin") return <CenterDashboardPage />;
  if (user?.role === "system_admin") return <PendingCentersPage />;
  return <div className="rounded-2xl bg-white p-8"><h1 className="text-2xl font-black">به پتینو خوش آمدی 🐾</h1><p className="mt-3 text-slate-500">از اینجا می‌تونی حیوانات خانگی، رزروها و اطلاعات حسابت رو مدیریت کنی.</p><div className="mt-6 flex flex-wrap gap-3"><Link className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white" to="/centers">پیدا کردن مرکز خدماتی</Link><Link className="rounded-xl bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-800" to="/dashboard/pets">مدیریت حیوانات</Link></div></div>;
}
function DashboardReservations() {
  const { user } = useAuth();
  return user?.role === "center_admin" ? <CenterReservationsPage /> : <MyReservationsPage />;
}
function DashboardPetsList() {
  const { user } = useAuth();
  return user?.role === "system_admin" ? <ProtectedRoute role="system_admin"><AdminPetsListPage /></ProtectedRoute> : <ProtectedRoute role="pet_owner"><PetsListPage /></ProtectedRoute>;
}
function DashboardPetForm() {
  const { user } = useAuth();
  return user?.role === "system_admin" ? <ProtectedRoute role="system_admin"><AdminPetFormPage /></ProtectedRoute> : <ProtectedRoute role="pet_owner"><PetFormPage /></ProtectedRoute>;
}
function DashboardServices() {
  const { user } = useAuth();
  return user?.role === "system_admin" ? <ProtectedRoute role="system_admin"><AdminServicesListPage /></ProtectedRoute> : <ProtectedRoute role="center_admin"><CenterServicesPage /></ProtectedRoute>;
}
function DashboardServiceForm() {
  return <ProtectedRoute role="system_admin"><AdminServiceFormPage /></ProtectedRoute>;
}

export const router = createBrowserRouter([
  { element: <PublicLayout />, children: [
    { path: "/", element: <HomePage /> },
    { path: "/centers", element: <CentersListPage /> },
    { path: "/centers/:id", element: <CenterDetailPage /> },
    { path: "/login", element: <LoginPage /> },
    { path: "/register", element: <RegisterPage /> },
    { path: "/mock-gateway", element: <MockGatewayPage /> },
    { path: "/reservations/new", element: <ProtectedRoute role="pet_owner"><CreateReservationPage /></ProtectedRoute> },
    { path: "/reservations/:id/pay", element: <ProtectedRoute role="pet_owner"><PayPage /></ProtectedRoute> },
    { path: "/403", element: <Forbidden /> },
  ] },
  { path: "/dashboard", element: <ProtectedRoute><DashboardLayout /></ProtectedRoute>, children: [
    { index: true, element: <DashboardHome /> },
    { path: "profile", element: <ProfilePage /> },

    // Shared paths select the correct feature by role.
    { path: "pets", element: <DashboardPetsList /> },
    { path: "pets/new", element: <DashboardPetForm /> },
    { path: "pets/:id/edit", element: <DashboardPetForm /> },
    { path: "services", element: <DashboardServices /> },
    { path: "services/new", element: <DashboardServiceForm /> },
    { path: "services/:id/edit", element: <DashboardServiceForm /> },
    { path: "reservations", element: <DashboardReservations /> },

    // Center-admin workspace.
    { path: "center", element: <ProtectedRoute role="center_admin"><CenterEditPage /></ProtectedRoute> },
    { path: "hours", element: <ProtectedRoute role="center_admin"><WorkingHoursPage /></ProtectedRoute> },
    { path: "blocked-slots", element: <ProtectedRoute role="center_admin"><BlockedSlotsPage /></ProtectedRoute> },
    { path: "daily-capacities", element: <ProtectedRoute role="center_admin"><DailyCapacitiesPage /></ProtectedRoute> },

    // System-admin workspace.
    { path: "pending-centers", element: <ProtectedRoute role="system_admin"><PendingCentersPage /></ProtectedRoute> },
    { path: "centers", element: <ProtectedRoute role="system_admin"><AdminCentersListPage /></ProtectedRoute> },
    { path: "centers/:id/edit", element: <ProtectedRoute role="system_admin"><AdminCenterFormPage /></ProtectedRoute> },
    { path: "users", element: <ProtectedRoute role="system_admin"><AdminUsersListPage /></ProtectedRoute> },
    { path: "users/new", element: <ProtectedRoute role="system_admin"><AdminUserFormPage /></ProtectedRoute> },
    { path: "users/:id/edit", element: <ProtectedRoute role="system_admin"><AdminUserFormPage /></ProtectedRoute> },
    { path: "admin-reservations", element: <ProtectedRoute role="system_admin"><AdminReservationsListPage /></ProtectedRoute> },
    { path: "admin-reservations/:id", element: <ProtectedRoute role="system_admin"><AdminReservationDetailPage /></ProtectedRoute> },

    { path: "notifications", element: <NotificationsPage /> },
  ] },
]);

import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import GuestLayout from "../layouts/GuestLayout";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import { PUBLIC_PAGES, INTERNAL_PAGES, INTERNAL_ROLES } from "../config/routes";
import Login from "../pages/Login";
import Register from "../pages/Register";
import { useAuth } from "../useAuth";
const guestAllowedRoutes = ["/home, /qente, /raporto"];

function AppRoutes() {
  const { user } = useAuth();

  const isStaff =
    user?.role === "ADMIN" ||
    user?.role === "SHELTER_MANAGER" ||
    user?.role === "STAFF" ||
    user?.role === "VETERINARIAN";
  const defaultRoute = isStaff ? "/dashboard" : "/Home";

  return (
    <Routes>
      <Route path="/" element={<Navigate to={defaultRoute} replace />} />

      <Route element={<GuestLayout />}>
        {PUBLIC_PAGES.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute
                roles={route.protected ? ["CITIZEN"] : ["CITIZEN", "GUEST"]}
              >
                {route.element}
              </ProtectedRoute>
            }
          />
        ))}
      </Route>

      <Route
        element={
          <MainLayout>
            <Outlet />
          </MainLayout>
        }
      >
        {INTERNAL_PAGES.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute roles={route.roles}>
                {route.element}
              </ProtectedRoute>
            }
          />
        ))}
      </Route>

      <Route path="/Login" element={<Login />} />
      <Route path="/Register" element={<Register />} />
    </Routes>
  );
}

export default AppRoutes;

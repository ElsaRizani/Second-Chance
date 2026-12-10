import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import GuestLayout from "../layouts/GuestLayout";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import { PUBLIC_PAGES, INTERNAL_PAGES, INTERNAL_ROLES } from "../config/routes";
import Login from "../pages/Login";
import Register from "../pages/Register";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/Home" replace />} />

      <Route element={<GuestLayout />}>
        {PUBLIC_PAGES.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={route.protected ? <ProtectedRoute roles={["CITIZEN"]}>{route.element}</ProtectedRoute> : route.element}
          />
        ))}
      </Route>

      <Route element={<MainLayout><Outlet /></MainLayout>}>
        {INTERNAL_PAGES.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute roles={INTERNAL_ROLES}>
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
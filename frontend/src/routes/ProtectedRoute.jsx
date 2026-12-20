import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../useAuth";

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="p-8 text-center">Duke u ngarkuar...</div>;

  if (!user) {
    if (roles?.includes("GUEST")) {
      return children ? children : <Outlet />;
    }
    return <Navigate to="/home" replace />;
  }

  const effectiveRole =
    (user.role === "STAFF" && user.jobTitle) ? user.jobTitle : user.role;

  if (roles && !roles.includes(effectiveRole)) {
    if (["ADMIN", "SHELTER_MANAGER", "STAFF"].includes(effectiveRole)) {
      return <Navigate to="/dashboard" replace />;
    }
    return <Navigate to="/Home" replace />;
  }

  const isStaff = ["ADMIN", "SHELTER_MANAGER", "STAFF", "VETERINARIAN"].includes(effectiveRole);

  const isPublicPage =
    !roles || roles.includes("CITIZEN") || roles.includes("GUESTS");

  if (isStaff && isPublicPage) {
    return <Navigate to="/dashboard" replace />;
  }

  return children ? children : <Outlet />;
}
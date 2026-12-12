import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../useAuth";

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  // if the auth state is still loading, show a loading indicator
  if (loading) return <div className="p-8 text-center">Duke u ngarkuar...</div>;

  //if user is not logged in, redirect to login
  if (!user) {
    if (roles?.includes("GUEST")) {
      return children ? children : <Outlet />;
    }

    return <Navigate to="/Login" replace />;
  }

  // if user role is not in the allowed roles, redirect to dashboard (for staff) or home (for citizens)
  if (roles && !roles.includes(user.role)) {
    if (["ADMIN", "SHELTER_MANAGER", "STAFF"].includes(user.role)) {
      return <Navigate to="/dashboard" replace />;
    }
    return <Navigate to="/Home" replace />;
  }

  // staff doesnt have access to public pages, redirect them to dashboard
  const isStaff = ["ADMIN", "SHELTER_MANAGER", "STAFF"].includes(user.role);

  const isPublicPage =
    !roles || roles.includes("CITIZEN") || roles.includes("GUESTS"); // Ndonjehere GUEST eshte GUESTS, kontrollo

  if (isStaff && isPublicPage) {
    return <Navigate to="/dashboard" replace />;
  }

  // Nëse kalon të gjitha kontrollet, shfaq faqen
  return children ? children : <Outlet />;
}
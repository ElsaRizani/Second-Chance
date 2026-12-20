export const INTERNAL_ROLES = ["ADMIN", "SHELTER_MANAGER", "STAFF", "VETERINARIAN"];
export const PUBLIC_ROLES = ["CITIZEN", "GUEST"];

export const getHomeRoute = (user) => {
  if (!user) return "/Home";

  if (INTERNAL_ROLES.includes(user.role)) {
    return "/admin/dashboard";
  }

  return "/Home";
};

export const HOME_ROUTES = {
  CITIZEN: "/Home",
  STAFF: "/dashboard",
  ADMIN: "/admin/dashboard",
  SHELTER_MANAGER: "/dashboard",
  VETERIANRIAN: "/dashboard",
};
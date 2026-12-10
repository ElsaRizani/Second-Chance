export const INTERNAL_ROLES = ["ADMIN", "SHELTER_MANAGER", "STAFF"];
export const PUBLIC_ROLES = ["CITIZEN", "GUEST"];

export const getHomeRoute = (user) => {
  if (!user) return "/Home";
  
  if (INTERNAL_ROLES.includes(user.role)) {
    return "/admin/paneli"; 
  }
  
  return "/Home";
};
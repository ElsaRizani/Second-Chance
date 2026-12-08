import api from "./api";

export async function login(email, password) {
  try {
    const response = await api.post("/api/auth/login", {
      email: email.trim(),
      password,
    });
    return response.data; // { id, email, fullName, role, jobTitle }
  } catch (err) {
    if (!err.response) {
      throw new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
    }
    throw new Error(
      err.response.data?.error ||
        err.response.data?.message ||
        "Ndodhi një gabim. Provo përsëri."
    );
  }
}

export function getCurrentUser() {
  const saved = localStorage.getItem("user");
  return saved ? JSON.parse(saved) : null;
}

export function logout() {
  localStorage.removeItem("user");
}


export function getRoleKey(user) {
  if (!user) return null;
  return user.role === "STAFF" ? user.jobTitle : user.role;
}
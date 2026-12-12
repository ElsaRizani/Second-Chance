import api from "./api";

export async function refreshCsrfToken() {
  const response = await api.get("/auth/csrf");
  const { token, headerName } = response.data ?? {};

  if (!token || !headerName) {
    throw new Error("Nuk u mur token-i i sigurise nga serveri.");
  }

  api.defaults.headers.common[headerName] = token;
}

export async function login(email, password) {
  try {
    await refreshCsrfToken();
    const response = await api.post("/auth/login", {
      email: email.trim(),
      password,
    });
    await refreshCsrfToken();
    return response.data;
  } catch (err) {
    if (err.response?.status === 401) {
      throw new Error("Email ose fjalekalim i gabuar.", { cause: err });
    }
    if (!err.response) {
      throw new Error("Nuk mund te lidhemi me sherbimin tani. Provo perseri me vone.", { cause: err });
    }
    throw new Error(err.response.data?.error || err.response.data?.message || "Ndodhi nje gabim. Provo perseri.", { cause: err });
  }
}

export async function getCurrentUser() {
  await refreshCsrfToken();
  try {
    const response = await api.get("/auth/me");
    return response.data;
  } catch (err) {
    if (err.response?.status === 401) return null;
    throw err;
  }
}

export async function logout() {
  await refreshCsrfToken();
  await api.post("/auth/logout");
}

export function getStoredUser() {
  const saved = localStorage.getItem("user");
  return saved ? JSON.parse(saved) : null;
}

export function saveStoredUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearStoredUser() {
  localStorage.removeItem("user");
}

export async function fetchMyJobTitle() {
  const response = await api.get("/staff/me/job-title");
  return response.data?.jobTitle ?? null;
}

export function getRoleKey(user) {
  if (!user) return null;
  return user.role === "STAFF" ? user.jobTitle : user.role;
}
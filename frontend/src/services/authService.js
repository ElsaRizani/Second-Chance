import api from "./api";

export async function refreshCsrfToken() {
  const response = await api.get("/api/auth/csrf");
  const { token, headerName } = response.data ?? {};

  if (!token || !headerName) {
    throw new Error("Nuk u mur token-i i sigurise nga serveri.");
  }

  api.defaults.headers.common[headerName] = token;
}

//merren te dhenat e userit nga serveri dhe i kthen ato, nese nuk ka user te kyqur kthen null
export async function login(email, password) {
  try {
    await refreshCsrfToken();

    const response = await api.post("/api/auth/login", {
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
      throw new Error("Nuk mund te lidhemi me sherbimin tani. Provo perseri me vone.", {
        cause: err,
      });
    }
    throw new Error(
      err.response.data?.error ||
      err.response.data?.message ||
      "Ndodhi nje gabim. Provo perseri.",
      { cause: err },
    );
  }
}

//merren te dhenat e userit aktual nga serveri, nese nuk ka user te kyqur kthen null
export async function getCurrentUser() {
  await refreshCsrfToken();

  try {
    const response = await api.get("/api/auth/me");
    return response.data;
  } catch (err) {
    if (err.response?.status === 401) {
      return null;
    }
    throw err;
  }
}

//useri behet logout the tokeni behet refresh
export async function logout() {
  await refreshCsrfToken();
  await api.post("/api/auth/logout");
}

// ---------------------------------------------------------------------------
// Funksionet me poshte i perdorin faqet e qytetarit dhe te menaxherit.
// Ruajne nje kopje te user-it ne localStorage qe faqet ta lexojne menjehere
// (pa pritur serverin) dhe te dergojne X-User-Id te endpoint-et e tyre.
// ---------------------------------------------------------------------------

// User-i i ruajtur pas login-it (sinkron); null nese nuk ka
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

// Pozicioni i stafit (SHELTER_MANAGER / VETERINARIAN); null per qytetaret dhe adminin
export async function fetchMyJobTitle() {
  const response = await api.get("/api/staff/me/job-title");
  return response.data?.jobTitle ?? null;
}

// Roli qe perdor UI: per stafin merret jobTitle, per te tjeret role
export function getRoleKey(user) {
  if (!user) return null;
  return user.role === "STAFF" ? user.jobTitle : user.role;
}
import api from "./api";
import { refreshCsrfToken } from "./authService";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk mund te lidhemi me sherbimin tani. Provo perseri me vone.");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

// "044 123 456" / "044-123-456" -> "044123456"
export function normalizePhone(phone) {
  return phone.replace(/[\s-]/g, "");
}

export async function registerCitizen(form) {
  try {
    await refreshCsrfToken();

    const response = await api.post("/api/citizens/register", {
      email: form.email.trim(),
      password: form.password,
      fullName: form.name.trim(),
      address: form.address.trim(),
      phone: normalizePhone(form.phone),
    });

    return response.data;
  } catch (err) {
    throw toError(err, "Ndodhi nje gabim. Provo perseri.");
  }
}

export async function getMyProfile(userId) {
  try {
    const response = await api.get("/api/citizens/me", {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Profili nuk u ngarkua. Provo perseri.");
  }
}

export async function updateMyProfile(userId, profileId, form) {
  try {
    const response = await api.put(
      `/api/citizens/${profileId}`,
      {
        fullName: form.fullName.trim(),
        address: form.address.trim(),
        phone: normalizePhone(form.phone),
      },
      { headers: { "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Ndryshimet nuk u ruajten. Provo perseri.");
  }
}
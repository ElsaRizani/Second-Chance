import api from "./api";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

// "044 123 456" / "044-123-456" -> "044123456"
export function normalizePhone(phone) {
  return phone.replace(/[\s-]/g, "");
}

export async function registerCitizen(form) {
  try {
    const response = await api.post("/api/citizens/register", {
      email: form.email.trim(),
      password: form.password,
      fullName: form.name.trim(),
      address: form.address.trim(),
      phone: normalizePhone(form.phone),
      personalId: form.personalId,
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Ndodhi një gabim. Provo përsëri.");
  }
}

export async function getMyProfile(userId) {
  try {
    const response = await api.get("/api/citizens/me", {
      headers: { "X-User-Id": userId },
    });
    return response.data; // { id, userId, email, fullName, address, phone, personalId }
  } catch (err) {
    throw toError(err, "Profili nuk u ngarkua. Provo përsëri.");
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
    throw toError(err, "Ndryshimet nuk u ruajtën. Provo përsëri.");
  }
}
import api from "./api";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

export async function createStrayReport(userId, form) {
  try {
    const response = await api.post(
      "/api/stray-reports",
      {
        location: form.location.trim(),
        description: form.description.trim(),
        color: form.color,
        photoURL: form.photoURL.trim() || null,
      },
      userId ? { headers: { "X-User-Id": userId } } : {}
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Ndodhi një gabim. Provo përsëri.");
  }
}

export async function getMyReports(userId) {
  try {
    const response = await api.get("/api/stray-reports/my", {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Raportimet nuk u ngarkuan. Provo përsëri.");
  }
}
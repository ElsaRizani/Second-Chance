import api from "./api";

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
import api from "./api";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

export async function getMyShelter(userId) {
  try {
    const response = await api.get("/api/shelters/my", {
      headers: { "X-User-Id": userId },
    });
    return response.data; // { id, name, municipality, capacity, dogCount }
  } catch (err) {
    throw toError(err, "Strehimorja nuk u ngarkua. Provo përsëri.");
  }
}
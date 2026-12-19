import api from "./api";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

export async function getMyShelter(userId) {
  try {
    const response = await api.get("/shelters/my", {
      headers: { "X-User-Id": userId },
    });
    return response.data; // { id, name, municipality, capacity, dogCount }
  } catch (err) {
    throw toError(err, "Strehimorja nuk u ngarkua. Provo përsëri.");
  }
}

export async function getAllShelters(userId) {
  try {
    const response = await api.get("/shelters", {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Strehimoret nuk u ngarkuan. Provo përsëri.");
  }
}

export async function createShelter(userId, payload) {
  try {
    const response = await api.post("/shelters", payload, {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    console.error("Shelter creation failed:", {
      status: err.response?.status,
      response: err.response?.data,
      payload,
    });
    throw toError(err, "Strehimorja nuk u krijua. Provo përsëri.");
  }
}
import api from "./api";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

export async function getAllTools(userId) {
  try {
    const response = await api.get("/api/tools", { headers: { "X-User-Id": userId } });
    return response.data; 
  } catch (err) {
    throw toError(err, "Mjetet nuk u ngarkuan. Provo përsëri.");
  }
}

export async function getMyShelterTools(userId) {
  try {
    const response = await api.get("/api/my-shelter/tools", { headers: { "X-User-Id": userId } });
    return response.data; 
  } catch (err) {
    throw toError(err, "Mjetet e strehimores nuk u ngarkuan. Provo përsëri.");
  }
}

export async function takeTool(userId, toolId, quantity) {
  try {
    const response = await api.post(
      "/api/my-shelter/tools",
      { toolId, quantity },
      { headers: { "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Mjeti nuk u mor. Provo përsëri.");
  }
}
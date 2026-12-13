import api from "./api";

export const TOOL_TYPES = [
  "Ushqim për qen",
  "Furnizime mjekësore",
  "Rripa dhe jakë",
  "Furnizime pastrimi",
  "Lodra",
  "Shtretër dhe batanije",
];

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(
    err.response.data?.error ||
    err.response.data?.message ||
    (typeof err.response.data === "string" ? err.response.data : null) ||
    fallback
  );
}

export async function getAllTools(userId) {
  try {
    const response = await api.get("/tools", {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Mjetet nuk u ngarkuan. Provo përsëri.");
  }
}

export async function createTool(userId, { type, quantity, shelterId = null }) {
  try {
    const response = await api.post(
      "/tools",
      { type, quantity: Number(quantity), shelterId },
      { headers: { "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Mjeti nuk u shtua. Provo përsëri.");
  }
}

export async function deleteTool(userId, toolId) {
  try {
    const response = await api.delete(`/tools/${toolId}`, {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Mjeti nuk u fshi. Provo përsëri.");
  }
}

export async function getShelterToolsById(shelterId) {
  try {
    const response = await api.get(`/shelters/${shelterId}/tools`);
    return response.data;
  } catch (err) {
    throw toError(err, "Mjetet e strehimores nuk u ngarkuan.");
  }
}

export async function allocateToolToShelter(userId, shelterId, toolId, requestedQuantity) {
  try {
    const response = await api.post(
      `/shelters/${shelterId}/tools`,
      { toolId: Number(toolId), requestedQuantity: Number(requestedQuantity) },
      { headers: { "X-Manager-Id": userId, "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Mjeti nuk u alokua në strehimore. Provo përsëri.");
  }
}

export async function getMyShelterTools(userId) {
  try {
    const response = await api.get("/my-shelter/tools", {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Mjetet e strehimores nuk u ngarkuan. Provo përsëri.");
  }
}

export async function takeTool(userId, toolId, quantity) {
  try {
    const response = await api.post(
      "/my-shelter/tools",
      { toolId, quantity },
      { headers: { "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Mjeti nuk u mor. Provo përsëri.");
  }
}

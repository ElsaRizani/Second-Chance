import api from "./api";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk mund te lidhemi me sherbimin tani. Provo perseri me vone.");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

export async function getSurrenderRecords(userId) {
  try {
    const response = await api.get("/surrender-records", {
      headers: { "X-User-Id": userId },
    });
    return response.data; // [{ id, citizenId, userId, name, lastName, reason, surrenderDate }]
  } catch (err) {
    throw toError(err, "Dorëzimet nuk u ngarkuan. Provo përsëri.");
  }
}

export async function getMySurrenders(userId) {
  try {
    const response = await api.get("/surrender-records/my/status", {
      headers: { "X-User-Id": userId },
    });
    return response.data; // [{ id, reason, surrenderDate, accepted, dogName, shelterName }]
  } catch (err) {
    throw toError(err, "Dorëzimet e tua nuk u ngarkuan. Provo përsëri.");
  }
}

export async function createSurrender(userId, form) {
  try {
    const response = await api.post(
      "/surrender-records",
      {
        name: form.name.trim(),
        lastName: form.lastName.trim(),
        reason: form.reason.trim(),
      },
      { headers: { "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Dorëzimi nuk u dërgua. Provo përsëri.");
  }
}
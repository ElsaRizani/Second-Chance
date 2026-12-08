import api from "./api";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export async function createCaptureRecord(userId, strayReportId) {
  try {
    const response = await api.post(
      "/api/capture-records",
      { strayReportId, captureDate: today() },
      { headers: { "X-User-Id": userId } }
    );
    return response.data;
  } catch (err) {
    throw toError(err, "Kapja nuk u regjistrua. Provo përsëri.");
  }
}

export async function getCaptureRecords(userId) {
  try {
    const response = await api.get("/api/capture-records", {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Qentë e kapur nuk u ngarkuan. Provo përsëri.");
  }
}
import api from "./api";
import { refreshCsrfToken } from "./authService";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  const data = err.response.data;
  if (typeof data === "string" && data.trim()) return new Error(data);
  return new Error(data?.error || data?.message || fallback);
}

export async function createStrayReport(form, photoFile) {
  try {
    await refreshCsrfToken();

    const data = new FormData();
    data.append("location", form.location.trim());
    data.append("description", form.description.trim());
    data.append("color", form.color);
    if (photoFile) data.append("photo", photoFile);

    const response = await api.post("/stray-reports/with-photo", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Ndodhi një gabim. Provo përsëri.");
  }
}

export async function updateMyReport(reportId, form, photoFile, removePhoto) {
  try {
    await refreshCsrfToken();

    const data = new FormData();
    data.append("location", form.location.trim());
    data.append("description", form.description.trim());
    data.append("color", form.color);
    data.append("removePhoto", removePhoto ? "true" : "false");
    if (photoFile) data.append("photo", photoFile);

    const response = await api.put(`/stray-reports/my/${reportId}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Raportimi nuk u përditësua. Provo përsëri.");
  }
}

export async function deleteMyReport(reportId) {
  try {
    await refreshCsrfToken();
    const response = await api.delete(`/stray-reports/my/${reportId}`);
    return response.data;
  } catch (err) {
    throw toError(err, "Raportimi nuk u fshi. Provo përsëri.");
  }
}

export async function getMyReports(userId) {
  try {
    const response = await api.get("/stray-reports/my", {
      headers: { "X-User-Id": userId },
    });
    return response.data;
  } catch (err) {
    throw toError(err, "Raportimet nuk u ngarkuan. Provo përsëri.");
  }
}

export async function getAllReports() {
  try {
    const response = await api.get("/stray-reports");
    return response.data;
  } catch (err) {
    throw toError(err, "Raportimet nuk u ngarkuan. Provo përsëri.");
  }
}

export async function updateReportStatus(reportId, status) {
  try {
    const response = await api.patch(`/stray-reports/${reportId}/status`, { status });
    return response.data;
  } catch (err) {
    throw toError(err, "Statusi nuk u ndryshua. Provo përsëri.");
  }
}
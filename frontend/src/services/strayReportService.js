import api from "./api";
import { refreshCsrfToken } from "./authService";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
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
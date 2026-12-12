import api from "./api";
import { refreshCsrfToken } from "./authService";

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  if (err.response.status === 401) {
    return new Error("Duhet të kyçesh për të dhuruar.");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

// kthen edhe checkoutUrl
export async function startDonationCheckout(amount, confirmAmount) {
  try {
    await refreshCsrfToken();
    const response = await api.post("/api/donations/checkout", { amount, confirmAmount });
    return response.data;
  } catch (err) {
    throw toError(err, "Pagesa nuk mund të fillonte. Provo përsëri.");
  }
}

export async function getMyDonation(id) {
  try {
    const response = await api.get(`/api/donations/${id}`);
    return response.data;
  } catch (err) {
    throw toError(err, "Donacioni nuk u gjet.");
  }
}

export async function cancelDonation(id) {
  try {
    await refreshCsrfToken();
    const response = await api.patch(`/api/donations/${id}/cancel`);
    return response.data;
  } catch (err) {
    throw toError(err, "Donacioni nuk mund të anulohej.");
  }
}

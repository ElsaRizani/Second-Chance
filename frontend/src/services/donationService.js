import api from "./api";
import { refreshCsrfToken } from "./authService";

// baseURL e ka /api, prandaj path-at fillojn pa /api

function toError(err, fallback) {
  if (!err.response) {
    return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  }
  if (err.response.status === 401) {
    return new Error("Duhet të kyçesh.");
  }
  if (err.response.status === 403) {
    return new Error("Nuk ke leje për këtë veprim.");
  }
  return new Error(err.response.data?.error || err.response.data?.message || fallback);
}

async function send(method, path, body, fallback) {
  try {
    if (method !== "get") await refreshCsrfToken();
    const response = await api[method](path, body);
    return response.data;
  } catch (err) {
    throw toError(err, fallback);
  }
}

// donacionet me para
export const startDonationCheckout = (amount, confirmAmount) =>
  send("post", "/donations/checkout", { amount, confirmAmount }, "Pagesa nuk mund të fillonte. Provo përsëri.");
export const getMyDonations = () => send("get", "/donations/my", undefined, "Donacionet nuk u ngarkuan.");
export const getMyDonation = (id) => send("get", `/donations/${id}`, undefined, "Donacioni nuk u gjet.");
export const cancelDonation = (id) =>
  send("patch", `/donations/${id}/cancel`, undefined, "Donacioni nuk mund të anulohej.");

// sponsorizimet
export const startSponsorshipCheckout = (dogId, monthlyAmount, confirmAmount) =>
  send("post", "/sponsorships/checkout", { dogId, monthlyAmount, confirmAmount }, "Sponsorizimi nuk mund të fillonte.");
export const getMySponsorships = () => send("get", "/sponsorships/my", undefined, "Sponsorizimet nuk u ngarkuan.");
export const changeSponsorship = (id, action) =>
  send("patch", `/sponsorships/${id}/${action}`, undefined, "Sponsorizimi nuk mund të ndryshohej.");

// donacionet ne natyre
export const submitInKindDonation = (data) =>
  send("post", "/in-kind-donations", data, "Donacioni në natyrë nuk u dërgua.");
export const getMyInKindDonations = () =>
  send("get", "/in-kind-donations/my", undefined, "Donacionet në natyrë nuk u ngarkuan.");
export const cancelInKindDonation = (id) =>
  send("patch", `/in-kind-donations/${id}/cancel`, undefined, "Donacioni nuk mund të anulohej.");

// faturat (vetem pagesat e kryera te qytetarit)
export const getMyInvoices = () => send("get", "/payments/my", undefined, "Faturat nuk u ngarkuan.");

export const getDogs =() => send("get", "/dogs", undefined, "Qentë nuk u ngarkuan.");

// per stafin/adminin
export const getAllDonations = () => send("get", "/donations", undefined, "Donacionet nuk u ngarkuan.");
export const getAllPayments = () => send("get", "/payments", undefined, "Pagesat nuk u ngarkuan.");
export const getAllSponsorships = () => send("get", "/sponsorships", undefined, "Sponsorizimet nuk u ngarkuan.");
export const getAllInKindDonations = () =>
  send("get", "/in-kind-donations", undefined, "Donacionet në natyrë nuk u ngarkuan.");
export const markInKindReceived = (id) =>
  send("patch", `/in-kind-donations/${id}/received`, undefined, "Nuk u shënua si e pranuar.");

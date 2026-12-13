import api from "./api";
import { refreshCsrfToken } from "./authService";

function toError(err, fallback) {
  if (!err.response) return new Error("Nuk u lidh me serverin. A është i ndezur backend-i?");
  if (err.response.status === 401) return new Error("Duhet të kyçesh.");
  if (err.response.status === 403) return new Error("Nuk ke leje për këtë veprim.");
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

// per qytetarin (popup)
export const getActiveAnnouncements = () =>
  send("get", "/announcements/active", undefined, "Njoftimet nuk u ngarkuan.");

// per adminin
export const getAllAnnouncements = () => send("get", "/announcements", undefined, "Njoftimet nuk u ngarkuan.");
export const createAnnouncement = (data) => send("post", "/announcements", data, "Njoftimi nuk u krijua.");
export const updateAnnouncement = (id, data) => send("put", `/announcements/${id}`, data, "Njoftimi nuk u ndryshua.");
export const setAnnouncementActive = (id, active) =>
  send("patch", `/announcements/${id}/${active ? "activate" : "deactivate"}`, undefined, "Statusi nuk u ndryshua.");
export const deleteAnnouncement = (id) => send("delete", `/announcements/${id}`, undefined, "Njoftimi nuk u fshi.");

// njoftimet publike qe qytetari i ka mbyll, ruhen ne browser per secilin user
const seenKey = (userId) => `seenAnnouncements:${userId}`;

export function getSeenAnnouncements(userId) {
  try {
    return JSON.parse(localStorage.getItem(seenKey(userId))) || [];
  } catch {
    return [];
  }
}

export function markAnnouncementsSeen(userId, ids) {
  const seen = new Set([...getSeenAnnouncements(userId), ...ids]);
  localStorage.setItem(seenKey(userId), JSON.stringify([...seen]));
}

import api from "./api";
import { refreshCsrfToken } from "./authService";

// njoftimet personale te user-it te kyqur
export async function getMyNotifications() {
  const response = await api.get("/notifications/my");
  return response.data;
}

export async function markNotificationRead(id) {
  await refreshCsrfToken();
  await api.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  await refreshCsrfToken();
  await api.patch("/notifications/read-all");
}

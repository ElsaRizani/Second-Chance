const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const BACKEND_ORIGIN = API_URL.replace(/\/api\/?$/, "");

export function photoSrc(url) {
  if (!url) return null;
  if (url.startsWith("/uploads/")) return `${BACKEND_ORIGIN}${url}`;
  return url;
}
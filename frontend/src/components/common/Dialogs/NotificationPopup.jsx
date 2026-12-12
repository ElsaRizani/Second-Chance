import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../../useAuth";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../../services/notificationService";

// sa shpesh kqyrim per njoftime te reja
const CHECK_EVERY_MS = 30000;

// ngjyra sipas titullit: lajm i mire / i keq / neutral
function kindOf(title = "") {
  const t = title.toLowerCase();
  if (/(refuzua|dështoi|deshtoi|anulua)/.test(t)) return "bad";
  if (/(krye|aprovua|pranua|aktivizua|sukses)/.test(t)) return "good";
  return "info";
}

const styles = {
  good: "bg-green-100 text-green-700",
  bad: "bg-red-100 text-red-600",
  info: "bg-[#F3ECDF] text-[#6B5738]",
};

const icons = {
  good: "M4.5 12.75l6 6 9-13.5",
  bad: "M6 18 18 6M6 6l12 12",
  info: "M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0",
};

// psh 12.12.2026, 23:19 (toLocaleString s'e njeh shqipen kudo)
function formatTime(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}, ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function NotificationPopup() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      getMyNotifications()
        // te vjetrat te parat, qe me i lexu sipas radhes
        .then((list) => setUnread(list.filter((n) => !n.read).reverse()))
        .catch(() => {}),
    []
  );

  useEffect(() => {
    if (!user) return;
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [user, load]);

  const current = unread[0];
  const open = !!user && !!current && !pathname.toLowerCase().startsWith("/login");

  const closeOne = useCallback(async () => {
    if (!current || busy) return;
    setBusy(true);
    try {
      await markNotificationRead(current.id);
    } catch {
      // edhe nese deshton, mos e blloko userin
    }
    setUnread((list) => list.slice(1));
    setBusy(false);
  }, [current, busy]);

  const closeAll = async () => {
    setBusy(true);
    try {
      await markAllNotificationsRead();
      setUnread([]);
    } catch {
      setUnread((list) => list.slice(1));
    }
    setBusy(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && closeOne();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeOne]);

  if (!open) return null;

  const kind = kindOf(current.title);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm" onClick={closeOne}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl"
      >
        <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${styles[kind]}`}>
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d={icons[kind]} />
          </svg>
        </div>

        {unread.length > 1 && (
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-gray-400">
            Njoftimi 1 nga {unread.length}
          </p>
        )}

        <h2 id="notification-title" className="mt-3 text-lg font-semibold text-gray-900">
          {current.title}
        </h2>
        <p className="mt-2 text-sm text-gray-500">{current.message}</p>
        <p className="mt-3 text-xs text-gray-400">{formatTime(current.sentAt)}</p>

        <div className="mt-6 flex gap-3">
          {unread.length > 1 && (
            <button
              type="button"
              onClick={closeAll}
              disabled={busy}
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
            >
              Shëno krejt si të lexuara
            </button>
          )}
          <button
            type="button"
            onClick={closeOne}
            disabled={busy}
            autoFocus
            className="flex-1 rounded-lg bg-[#C8AD7F] px-4 py-2.5 text-sm font-semibold text-[#4A3C27] transition hover:bg-[#D2BA8F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5738]/40 disabled:opacity-60"
          >
            {unread.length > 1 ? "Tjetri" : "Në rregull"}
          </button>
        </div>
      </div>
    </div>
  );
}

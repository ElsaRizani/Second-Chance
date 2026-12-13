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
// sa njoftime te vogla shfaqen njeheresh (stafi/admini)
const MAX_TOASTS = 3;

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

function Icon({ kind, size }) {
  return (
    <svg className={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d={icons[kind]} />
    </svg>
  );
}

// qytetari: njoftim i madh ne mes, nje nga nje
function BigPopup({ unread, onClose, onCloseAll }) {
  const current = unread[0];
  const kind = kindOf(current.title);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose(current.id);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current.id, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm" onClick={() => onClose(current.id)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl"
      >
        <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${styles[kind]}`}>
          <Icon kind={kind} size="h-6 w-6" />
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
              onClick={onCloseAll}
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Shëno krejt si të lexuara
            </button>
          )}
          <button
            type="button"
            onClick={() => onClose(current.id)}
            autoFocus
            className="flex-1 rounded-lg bg-[#C8AD7F] px-4 py-2.5 text-sm font-semibold text-[#4A3C27] transition hover:bg-[#D2BA8F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5738]/40"
          >
            {unread.length > 1 ? "Tjetri" : "Në rregull"}
          </button>
        </div>
      </div>
    </div>
  );
}

// stafi/admini: njoftime te vogla lart djathtas, secili me x
function SmallToasts({ unread, onClose, onCloseAll }) {
  const visible = unread.slice(0, MAX_TOASTS);
  const hidden = unread.length - visible.length;

  return (
    <div className="fixed right-4 top-20 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3" aria-live="polite">
      {visible.map((n) => {
        const kind = kindOf(n.title);
        return (
          <div key={n.id} role="status" className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-lg">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${styles[kind]}`}>
              <Icon kind={kind} size="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900">{n.title}</p>
              <p className="mt-0.5 text-sm text-gray-500">{n.message}</p>
              <p className="mt-1 text-xs text-gray-400">{formatTime(n.sentAt)}</p>
            </div>
            <button
              type="button"
              onClick={() => onClose(n.id)}
              aria-label="Mbyll njoftimin"
              className="-m-1 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
            >
              <Icon kind="bad" size="h-4 w-4" />
            </button>
          </div>
        );
      })}

      {unread.length > 1 && (
        <div className="flex items-center justify-end gap-3 text-xs">
          {hidden > 0 && <span className="text-gray-500">+{hidden} të tjera</span>}
          <button type="button" onClick={onCloseAll} className="font-semibold text-[#6B5738] hover:underline">
            Mbyll krejt
          </button>
        </div>
      )}
    </div>
  );
}

export default function NotificationPopup() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState([]);

  const load = useCallback(
    () =>
      getMyNotifications()
        .then((list) => setUnread(list.filter((n) => !n.read)))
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

  // hiqet menjeher nga ekrani, edhe nese backend deshton
  const closeOne = useCallback((id) => {
    setUnread((list) => list.filter((n) => n.id !== id));
    markNotificationRead(id).catch(() => {});
  }, []);

  const closeAll = () => {
    setUnread([]);
    markAllNotificationsRead().catch(() => {});
  };

  if (!user || unread.length === 0 || pathname.toLowerCase().startsWith("/login")) return null;

  if (user.role === "CITIZEN") {
    // te vjetrat te parat, qe me i lexu sipas radhes
    return <BigPopup unread={[...unread].reverse()} onClose={closeOne} onCloseAll={closeAll} />;
  }
  return <SmallToasts unread={unread} onClose={closeOne} onCloseAll={closeAll} />;
}

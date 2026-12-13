import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../../useAuth";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../../services/notificationService";
import {
  getActiveAnnouncements,
  getSeenAnnouncements,
  markAnnouncementsSeen,
} from "../../../services/announcementService";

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
  announce: "bg-[#F3ECDF] text-[#6B5738]",
};

const icons = {
  announce: "M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 1 1 0-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 0 1-1.44-4.282m3.102.069a18.03 18.03 0 0 1-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 0 1 8.835 2.535M10.34 6.66a23.847 23.847 0 0 0 8.835-2.535m0 0A23.74 23.74 0 0 0 18.795 3m.38 1.125a23.91 23.91 0 0 1 1.014 5.395m-1.014 8.855c-.118.38-.245.754-.38 1.125m.38-1.125a23.91 23.91 0 0 0 1.014-5.395m0-3.46c.495.413.811 1.035.811 1.73 0 .695-.316 1.317-.811 1.73m0-3.46a24.347 24.347 0 0 1 0 3.46",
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

// psh 13.12.2026 (per daten e njoftimit publik, pa ore)
function formatDay(value) {
  const [y, m, d] = String(value || "").split("-");
  return d ? `${d}.${m}.${y}` : "";
}

// qytetari: njoftim i madh ne mes, nje nga nje
// items = njoftimet personale + ato publike, ne te njejtin format
function BigPopup({ items, onClose, onCloseAll }) {
  const current = items[0];
  const { kind } = current;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose(current);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm" onClick={() => onClose(current)}>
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

        {(items.length > 1 || current.type === "announcement") && (
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-gray-400">
            {current.type === "announcement" ? "Njoftim nga strehimorja" : "Njoftimi"}
            {items.length > 1 && ` · 1 nga ${items.length}`}
          </p>
        )}

        <h2 id="notification-title" className="mt-3 text-lg font-semibold text-gray-900">
          {current.title}
        </h2>
        <p className="mt-2 max-h-60 overflow-y-auto whitespace-pre-line text-sm text-gray-500">{current.message}</p>
        <p className="mt-3 text-xs text-gray-400">{current.time}</p>

        <div className="mt-6 flex gap-3">
          {items.length > 1 && (
            <button
              type="button"
              onClick={onCloseAll}
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Mbyll krejt
            </button>
          )}
          <button
            type="button"
            onClick={() => onClose(current)}
            autoFocus
            className="flex-1 rounded-lg bg-[#C8AD7F] px-4 py-2.5 text-sm font-semibold text-[#4A3C27] transition hover:bg-[#D2BA8F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5738]/40"
          >
            {items.length > 1 ? "Tjetri" : "Në rregull"}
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
  const [announcements, setAnnouncements] = useState([]);
  const userId = user?.id;
  const isCitizen = user?.role === "CITIZEN";

  const load = useCallback(() => {
    getMyNotifications()
      .then((list) => setUnread(list.filter((n) => !n.read)))
      .catch(() => {});
    // njoftimet publike vetem per qytetarin, pa ato qe i ka mbyll njehere
    if (isCitizen) {
      getActiveAnnouncements()
        .then((list) => {
          const seen = getSeenAnnouncements(userId);
          setAnnouncements(list.filter((a) => !seen.includes(a.id)));
        })
        .catch(() => {});
    }
  }, [isCitizen, userId]);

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

  const closeAnnouncement = useCallback(
    (id) => {
      setAnnouncements((list) => list.filter((a) => a.id !== id));
      markAnnouncementsSeen(userId, [id]);
    },
    [userId]
  );

  // qytetari: nje item mund te jete njoftim personal ose publik
  const closeItem = useCallback(
    (item) => (item.type === "announcement" ? closeAnnouncement(item.id) : closeOne(item.id)),
    [closeAnnouncement, closeOne]
  );

  const closeAll = () => {
    if (unread.length > 0) {
      setUnread([]);
      markAllNotificationsRead().catch(() => {});
    }
    if (announcements.length > 0) {
      markAnnouncementsSeen(userId, announcements.map((a) => a.id));
      setAnnouncements([]);
    }
  };

  if (!user || pathname.toLowerCase().startsWith("/login")) return null;

  if (isCitizen) {
    // se pari njoftimet personale (te vjetrat te parat), pastaj ato publike
    const items = [
      ...[...unread].reverse().map((n) => ({
        type: "notification",
        id: n.id,
        title: n.title,
        message: n.message,
        time: formatTime(n.sentAt),
        kind: kindOf(n.title),
      })),
      ...announcements.map((a) => ({
        type: "announcement",
        id: a.id,
        title: a.title,
        message: a.content,
        time: formatDay(a.publishedDate),
        kind: "announce",
      })),
    ];
    if (items.length === 0) return null;
    return <BigPopup items={items} onClose={closeItem} onCloseAll={closeAll} />;
  }

  if (unread.length === 0) return null;
  return <SmallToasts unread={unread} onClose={closeOne} onCloseAll={closeAll} />;
}

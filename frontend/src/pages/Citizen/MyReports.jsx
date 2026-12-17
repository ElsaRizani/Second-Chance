import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../useAuth";
import { getMyReports, updateMyReport, deleteMyReport } from "../../services/strayReportService";
import { photoSrc } from "../../services/photoUrl";

const statusStyles = {
  OPEN: { label: "E hapur", className: "bg-yellow-100 text-yellow-800" },
  IN_PROGRESS: { label: "Në proces", className: "bg-blue-100 text-blue-800" },
  CAPTURED: { label: "Qeni u kap", className: "bg-green-100 text-green-800" },
  CLOSED: { label: "E mbyllur", className: "bg-gray-100 text-gray-700" },
};

const COLORS = ["Kafe", "E zezë", "E bardhë", "Bezhë", "Gri", "Laraman", "Tjetër"];
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

function StatusBadge({ status }) {
  const style = statusStyles[status] ?? {
    label: status ?? "Pa status",
    className: "bg-gray-100 text-gray-700",
  };
  return (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}>
      {style.label}
    </span>
  );
}

function DogIcon() {
  return (
    <svg className="h-10 w-10 text-[#C8AD7F]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75ZM4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309" />
    </svg>
  );
}

function ReportPhoto({ url }) {
  const [failed, setFailed] = useState(false);
  const src = photoSrc(url);

  if (!src || failed) return <DogIcon />;

  return (
    <a href={src} target="_blank" rel="noreferrer" className="block h-full w-full">
      <img
        src={src}
        alt="Qeni i raportuar"
        className="h-full w-full object-cover"
        onError={() => setFailed(true)}
      />
    </a>
  );
}

function Modal({ children, onClose, disabled }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !disabled) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, disabled]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={() => !disabled && onClose()}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function EditReportModal({ report, onClose, onSaved }) {
  const [form, setForm] = useState({
    location: report.location ?? "",
    color: report.color ?? "",
    description: report.description ?? "",
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef(null);

  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const colorOptions = form.color && !COLORS.includes(form.color) ? [form.color, ...COLORS] : COLORS;
  const currentSrc = photo ? preview : removePhoto ? null : photoSrc(report.photoURL);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Lejohen vetëm foto JPG, PNG ose WEBP.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Fotoja nuk duhet të jetë më e madhe se 5MB.");
      return;
    }
    setError("");
    setPhoto(file);
    setRemovePhoto(false);
  };

  const handleRemovePhoto = () => {
    setPhoto(null);
    setRemovePhoto(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.location.trim() || !form.description.trim() || !form.color) {
      setError("Plotëso vendndodhjen, ngjyrën dhe përshkrimin.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await updateMyReport(report.id, form, photo, removePhoto && !photo);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose} disabled={saving}>
      <div className="flex items-start justify-between">
        <h2 className="text-xl font-bold text-[#6B5738]">Ndrysho raportimin #{report.id}</h2>
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="text-2xl leading-none text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Vendndodhja</label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#C8AD7F] focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]/40"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Ngjyra</label>
          <select
            name="color"
            value={form.color}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-[#C8AD7F] focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]/40"
          >
            <option value="">Zgjidh ngjyrën</option>
            {colorOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Përshkrimi</label>
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#C8AD7F] focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]/40"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Fotoja</label>
          <div className="mt-2 flex items-center gap-4">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F3ECDF]">
              {currentSrc ? (
                <img src={currentSrc} alt="Fotoja e qenit" className="h-full w-full object-cover" />
              ) : (
                <DogIcon />
              )}
            </div>
            <div className="flex flex-col gap-2">
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="rounded-lg border border-[#C8AD7F] px-4 py-2 text-sm font-medium text-[#6B5738] hover:bg-[#F3ECDF] transition"
              >
                {currentSrc ? "Ndrysho foton" : "Shto foto"}
              </button>
              {currentSrc && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
                >
                  Hiq foton
                </button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg px-5 py-2.5 font-medium text-gray-600 hover:bg-gray-100 transition"
          >
            Anulo
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#C8AD7F] px-5 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] disabled:opacity-60 transition"
          >
            {saving ? "Duke ruajtur..." : "Ruaj ndryshimet"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteReportModal({ report, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      await deleteMyReport(report.id);
      onDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  return (
    <Modal onClose={onClose} disabled={deleting}>
      <h2 className="text-xl font-bold text-[#6B5738]">Fshij raportimin?</h2>
      <p className="mt-3 text-gray-600">
        A je i sigurt që do ta fshish raportimin <span className="font-semibold">#{report.id}</span> për{" "}
        <span className="font-semibold">{report.location}</span>? Ky veprim nuk mund të kthehet.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={deleting}
          className="rounded-lg px-5 py-2.5 font-medium text-gray-600 hover:bg-gray-100 transition"
        >
          Anulo
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition"
        >
          {deleting ? "Duke fshirë..." : "Fshij"}
        </button>
      </div>
    </Modal>
  );
}

export default function MyReports() {
  const { user, loading: authLoading } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const loadReports = useCallback(() => {
    if (!user?.id) return;
    getMyReports(user.id)
      .then((data) => {
        setReports([...data].sort((a, b) => b.id - a.id));
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user?.id]);

  useEffect(() => {
    if (authLoading || !user?.id) return;
    loadReports();
  }, [authLoading, user?.id, loadReports]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleSaved = () => {
    setEditing(null);
    setNotice("Raportimi u përditësua me sukses.");
    loadReports();
  };

  const handleDeleted = () => {
    const id = deleting.id;
    setDeleting(null);
    setReports((prev) => prev.filter((r) => r.id !== id));
    setNotice("Raportimi u fshi me sukses.");
  };

  if (authLoading) {
    return <p role="status" className="mt-8 text-gray-500">Duke kontrolluar sesionin...</p>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto mt-16 rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-gray-600">Duhet të kyçesh për të parë raportimet e tua.</p>
        <Link
          to="/Login"
          state={{ from: "/raportimet-e-mia" }}
          className="mt-4 inline-block rounded-lg bg-[#C8AD7F] px-6 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition"
        >
          Kyçu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#6B5738]">Raportimet e mia</h1>
          <p className="mt-1 text-gray-500">Qentë që ke raportuar dhe statusi i tyre.</p>
        </div>
        <Link
          to="/Raporto"
          className="rounded-lg bg-[#C8AD7F] px-5 py-2.5 text-center font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition"
        >
          + Raportim i ri
        </Link>
      </div>

      {notice && (
        <div className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {loading && <p className="mt-8 text-gray-500">Duke i ngarkuar raportimet...</p>}

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && reports.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-gray-500">Nuk ke bërë ende asnjë raportim.</p>
          <Link to="/Raporto" className="mt-2 inline-block font-medium text-[#6B5738] hover:underline">
            Raporto qenin e parë
          </Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => (
          <div key={report.id} className="flex overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="w-36 shrink-0 bg-[#F3ECDF] flex items-center justify-center min-h-40">
              <ReportPhoto key={report.photoURL ?? "none"} url={report.photoURL} />
            </div>

            <div className="flex flex-1 flex-col p-5 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold text-gray-900 truncate">{report.location}</h2>
                <StatusBadge status={report.status} />
              </div>
              <p className="mt-1 text-sm text-gray-500">Ngjyra: {report.color}</p>
              <p className="mt-3 text-sm text-gray-600 line-clamp-3">{report.description}</p>

              <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                <p className="text-xs text-gray-400">Raportimi #{report.id}</p>
                {report.status === "OPEN" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(report)}
                      className="rounded-lg border border-[#C8AD7F] px-3 py-1.5 text-xs font-semibold text-[#6B5738] hover:bg-[#F3ECDF] transition"
                    >
                      Ndrysho
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(report)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                    >
                      Fshij
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <EditReportModal report={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}

      {deleting && (
        <DeleteReportModal report={deleting} onClose={() => setDeleting(null)} onDeleted={handleDeleted} />
      )}
    </div>
  );
}
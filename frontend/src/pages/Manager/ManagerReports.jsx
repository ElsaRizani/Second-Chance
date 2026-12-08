import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCurrentUser } from "../../services/authService";
import { getAllReports, updateReportStatus } from "../../services/strayReportService";
import { createCaptureRecord } from "../../services/captureService";

const statusStyles = {
  OPEN: { label: "E hapur", className: "bg-yellow-100 text-yellow-800" },
  IN_PROGRESS: { label: "Ekipi u dërgua", className: "bg-blue-100 text-blue-800" },
  CAPTURED: { label: "Qeni u kap", className: "bg-green-100 text-green-800" },
  CLOSED: { label: "E mbyllur", className: "bg-gray-100 text-gray-700" },
};

const filters = [
  { key: "ALL", label: "Të gjitha" },
  { key: "OPEN", label: "E hapura" },
  { key: "IN_PROGRESS", label: "Ekipi u dërgua" },
  { key: "CAPTURED", label: "Të kapura" },
];

function StatusBadge({ status }) {
  const style = statusStyles[status] ?? { label: status ?? "Pa status", className: "bg-gray-100 text-gray-700" };
  return (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}>
      {style.label}
    </span>
  );
}

const actionButton =
  "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60";

export default function ManagerReports() {
  const user = getCurrentUser();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    getAllReports()
      .then((data) => setReports([...data].sort((a, b) => b.id - a.id))) 
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const setRowStatus = (id, status) =>
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));

  const runAction = async (report, action, newStatus, successMessage) => {
    setActionError("");
    setActionSuccess("");
    setUpdatingId(report.id);
    try {
      await action();
      setRowStatus(report.id, newStatus);
      setActionSuccess(successMessage);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const sendTeam = (report) =>
    runAction(
      report,
      () => updateReportStatus(report.id, "IN_PROGRESS"),
      "IN_PROGRESS",
      `Ekipi u dërgua për raportimin #${report.id}.`
    );

  const markCaptured = (report) =>
    runAction(
      report,
      () => createCaptureRecord(user.id, report.id),
      "CAPTURED",
      `Raportimi #${report.id} u shënua si i kapur dhe u shtua te Qentë e kapur.`
    );

  const visible = filter === "ALL" ? reports : reports.filter((r) => r.status === filter);
  const countFor = (key) => (key === "ALL" ? reports.length : reports.filter((r) => r.status === key).length);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Raportimet</h1>
      <p className="mt-1 text-gray-500">Qentë endacakë të raportuar nga qytetarët dhe mysafirët.</p>

      {/* Filtrat */}
      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              filter === f.key ? "bg-[#C8AD7F] text-[#4A3C27]" : "bg-white text-gray-600 hover:bg-[#F3ECDF]"
            }`}
          >
            {f.label} ({countFor(f.key)})
          </button>
        ))}
      </div>

      {loading && <p className="mt-8 text-gray-500">Duke i ngarkuar raportimet...</p>}

      {(error || actionError) && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || actionError}
        </div>
      )}

      {actionSuccess && (
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          <span className="flex-1">{actionSuccess}</span>
          <Link to="/menaxher/qente-e-kapur" className="underline">
            Shiko qentë e kapur
          </Link>
        </div>
      )}

      {!loading && !error && (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF7F1] text-left text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">#</th>
                <th className="px-5 py-3 font-medium">Foto</th>
                <th className="px-5 py-3 font-medium">Vendndodhja</th>
                <th className="px-5 py-3 font-medium">Ngjyra</th>
                <th className="px-5 py-3 font-medium">Raportuesi</th>
                <th className="px-5 py-3 font-medium">Statusi</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECDF]">
              {visible.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="px-5 py-4 text-gray-400">{r.id}</td>
                  <td className="px-5 py-4">
                    {r.photoURL ? (
                      <a href={r.photoURL} target="_blank" rel="noreferrer">
                        <img src={r.photoURL} alt="Qeni" className="h-12 w-12 rounded-lg object-cover" />
                      </a>
                    ) : (
                      <div className="h-12 w-12 rounded-lg bg-[#F3ECDF]" />
                    )}
                  </td>
                  <td className="px-5 py-4 max-w-xs">
                    <p className="font-medium text-gray-900">{r.location}</p>
                    <p className="mt-1 text-gray-500 line-clamp-2">{r.description}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-700">{r.color}</td>
                  <td className="px-5 py-4">
                    {r.reporterId ? (
                      <span className="text-gray-700">{r.reporterName ?? `Qytetar #${r.reporterId}`}</span>
                    ) : (
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        Mysafir
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    {r.status === "OPEN" && (
                      <button
                        type="button"
                        onClick={() => sendTeam(r)}
                        disabled={updatingId === r.id}
                        className={`${actionButton} bg-[#C8AD7F] text-[#4A3C27] hover:bg-[#D2BA8F]`}
                      >
                        {updatingId === r.id ? "Duke u dërguar..." : "Dërgo ekipin"}
                      </button>
                    )}
                    {r.status === "IN_PROGRESS" && (
                      <button
                        type="button"
                        onClick={() => markCaptured(r)}
                        disabled={updatingId === r.id}
                        className={`${actionButton} bg-green-600 text-white hover:bg-green-700`}
                      >
                        {updatingId === r.id ? "Duke u ruajtur..." : "Shëno si të kapur"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {visible.length === 0 && (
            <p className="p-8 text-center text-gray-400">Nuk ka raportime me këtë status.</p>
          )}
        </div>
      )}
    </div>
  );
}
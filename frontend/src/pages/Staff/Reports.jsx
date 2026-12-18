import { useState, useEffect, useCallback } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getAllReports } from "../../services/strayReportService";
import { useAuth } from "../../useAuth";
import { createCaptureRecord } from "../../services/captureService";
import { photoSrc } from "../../services/photoUrl";

function formatDate(date) {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div className="fixed top-6 right-6 z-[60] w-full max-w-sm">
      <div
        role="status"
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${
          isError ? "border-red-200 bg-red-50 text-red-800" : "border-green-200 bg-green-50 text-green-800"
        }`}
      >
        {isError ? (
          <svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
          </svg>
        ) : (
          <svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        )}
        <p className="flex-1 text-sm font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-current opacity-60 hover:opacity-100"
          aria-label="Mbyll"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function ReportModal({ report, onClose }) {
  const [failed, setFailed] = useState(false);
  const src = photoSrc(report.photoURL);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#F3ECDF] px-6 py-4">
          <h2 className="text-lg font-semibold text-[#6B5738]">Raportimi #{report.id}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Mbyll"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="bg-[#F3ECDF]">
          {src && !failed ? (
            <a href={src} target="_blank" rel="noreferrer">
              <img
                src={src}
                alt="Qeni i raportuar"
                className="mx-auto max-h-[60vh] w-full object-contain"
                onError={() => setFailed(true)}
              />
            </a>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-gray-500">
              <svg className="h-14 w-14 text-[#C8AD7F]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.960-1.45 2.344-2.5M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75ZM4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309" />
              </svg>
              <span className="text-sm">
                {src ? "Fotoja nuk u gjet." : "Ky raportim nuk ka foto."}
              </span>
            </div>
          )}
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 px-6 py-5 text-sm">
          <div>
            <dt className="text-gray-500">Vendndodhja</dt>
            <dd className="font-medium text-gray-900">{report.location}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Ngjyra</dt>
            <dd className="text-gray-900">{report.color}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Raportuesi</dt>
            <dd className="text-gray-900">
              {report.reporterId ? report.reporterName ?? `Qytetar #${report.reporterId}` : "Mysafir"}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Statusi</dt>
            <dd className="text-gray-900">{report.status || "OPEN"}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-gray-500">Përshkrimi</dt>
            <dd className="text-gray-900">{report.description}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export default function Reports() {
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [sendingId, setSendingId] = useState(null);
  const [toast, setToast] = useState(null);
  const { user } = useAuth();

  const loadReports = useCallback(() => {
    return getAllReports()
      .then((data) => setReports(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const closeToast = useCallback(() => setToast(null), []);

  const handleSendTeam = async (row) => {
    setSendingId(row.id);
    try {
      await createCaptureRecord(user.id, row.id, new Date().toISOString().split("T")[0]);
      setToast({ type: "success", message: "Ekipi u dërgua! Raportimi kaloi te 'Qentë e Kapur'." });
      await loadReports();
    } catch (err) {
      setToast({ type: "error", message: "Gabim: " + err.message });
    } finally {
      setSendingId(null);
    }
  };

  const columns = [
    {
      key: "id",
      label: "#",
      render: (id) => <span className="text-gray-400">#{id}</span>
    },
    {
      key: "location",
      label: "Vendndodhja",
      render: (loc) => <span className="font-medium text-gray-900">{loc}</span>
    },
    {
      key: "description",
      label: "Përshkrimi"
    },
    {
      key: "color",
      label: "Ngjyra"
    },
    {
      key: "captureDate",
      label: "Data",
      render: (date) => formatDate(date)
    },
    {
      key: "status",
      label: "Statusi",
      render: (status) => {
        const currentStatus = status || "OPEN";
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${currentStatus === "OPEN" ? "bg-yellow-100 text-yellow-800" :
              currentStatus === "CAPTURED" ? "bg-green-100 text-green-800" : "bg-gray-100"
            }`}>
            {currentStatus}
          </span>
        );
      }
    },
    {
      key: "actions",
      label: "Veprime",
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelected(row)}
            className="border border-[#C8AD7F] text-[#6B5738] px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#FAF7F1] transition whitespace-nowrap"
          >
            Shiko
          </button>

          {row.status === "CAPTURED" && (
            <span className="text-green-600 text-xs font-semibold whitespace-nowrap">E kapur</span>
          )}

          {(row.status || "OPEN") === "OPEN" && (
            <button
              type="button"
              onClick={() => handleSendTeam(row)}
              disabled={sendingId === row.id}
              className="bg-[#C8AD7F] text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#b59b6f] disabled:opacity-60 transition whitespace-nowrap"
            >
              {sendingId === row.id ? "Duke dërguar..." : "Dërgo ekipin"}
            </button>
          )}
        </div>
      )
    }
  ];

  const filteredRows = reports.filter((r) => {
    const reportStatus = r.status || "OPEN";
    const matchesTab = tab === "ALL" || reportStatus === tab;

    const matchesSearch = Object.values(r).some(val =>
      String(val).toLowerCase().includes(search.toLowerCase())
    );
    return matchesTab && matchesSearch;
  });

  const tabs = [
    { key: "ALL", label: "Të gjitha", count: reports.length },
    { key: "OPEN", label: "Të hapura", count: reports.filter(r => (r.status || "OPEN") === "OPEN").length },
    { key: "CAPTURED", label: "Të kapura", count: reports.filter(r => r.status === "CAPTURED").length },
  ];

  return (
    <PageContainer
      title="Raportimet"
      subtitle="Raportimet e qenve endacakë."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko sipas vendit ose raportuesit..."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      <DataTable columns={columns} data={filteredRows} loading={loading} error={error} />

      {selected && <ReportModal report={selected} onClose={() => setSelected(null)} />}

      <Toast toast={toast} onClose={closeToast} />
    </PageContainer>
  );
}
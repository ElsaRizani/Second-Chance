import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../useAuth";
import { getMyReports } from "../../services/strayReportService";
import { photoSrc } from "../../services/photoUrl";

const statusStyles = {
  OPEN: { label: "E hapur", className: "bg-yellow-100 text-yellow-800" },
  IN_PROGRESS: { label: "Në proces", className: "bg-blue-100 text-blue-800" },
  CAPTURED: { label: "Qeni u kap", className: "bg-green-100 text-green-800" },
  CLOSED: { label: "E mbyllur", className: "bg-gray-100 text-gray-700" },
};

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

export default function MyReports() {
  const { user, loading: authLoading } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || !user?.id) return;
    getMyReports(user.id)
      .then((data) => setReports([...data].sort((a, b) => b.id - a.id)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [authLoading, user?.id]);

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
            <div className="h-40 w-36 shrink-0 bg-[#F3ECDF] flex items-center justify-center">
              <ReportPhoto url={report.photoURL} />
            </div>

            <div className="flex-1 p-5 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold text-gray-900 truncate">{report.location}</h2>
                <StatusBadge status={report.status} />
              </div>
              <p className="mt-1 text-sm text-gray-500">Ngjyra: {report.color}</p>
              <p className="mt-3 text-sm text-gray-600 line-clamp-3">{report.description}</p>
              <p className="mt-3 text-xs text-gray-400">Raportimi #{report.id}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCurrentUser } from "../../services/authService";
import { getMyShelterDogs } from "../../services/dogService";

const statusStyles = {
  IN_SHELTER: { label: "Në strehimore", className: "bg-[#F3ECDF] text-[#6B5738]" },
  PENDING_ADOPTION: { label: "Në proces adoptimi", className: "bg-blue-100 text-blue-800" },
  ADOPTED: { label: "I adoptuar", className: "bg-green-100 text-green-800" },
  STRAY: { label: "Endacak", className: "bg-gray-100 text-gray-700" },
};

function formatAge(age) {
  if (!age || age < 1) return "Më pak se 1 vjeç";
  return `${age} vjeç`;
}

export default function ShelterDogs() {
  const user = getCurrentUser();

  const [dogs, setDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;
    getMyShelterDogs(user.id)
      .then((data) => setDogs([...data].sort((a, b) => b.id - a.id)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const term = search.trim().toLowerCase();
  const visible = dogs.filter(
    (d) => d.name?.toLowerCase().includes(term) || d.breed?.toLowerCase().includes(term)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#6B5738]">Qentë</h1>
          <p className="mt-1 text-gray-500">Qentë e regjistruar në strehimoren tënde.</p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Kërko sipas emrit ose racës..."
          className="w-full sm:w-72 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
        />
      </div>

      {loading && <p className="mt-8 text-gray-500">Duke i ngarkuar qentë...</p>}

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && dogs.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-gray-400">Strehimorja nuk ka ende qen të regjistruar.</p>
          <Link to="/menaxher/qente-e-kapur" className="mt-2 inline-block font-medium text-[#6B5738] hover:underline">
            Regjistro një qen nga Qentë e kapur
          </Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {visible.map((dog) => {
          const status = statusStyles[dog.status] ?? { label: dog.status, className: "bg-gray-100 text-gray-700" };
          return (
            <div key={dog.id} className="flex overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="w-28 shrink-0 bg-[#F3ECDF]">
                {dog.photoUrl && <img src={dog.photoUrl} alt={dog.name} className="h-full w-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-gray-900 truncate">{dog.name}</h2>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>
                    {status.label}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  {dog.breed} · {formatAge(dog.estimatedAge)}
                </p>
                <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                  <span className="font-medium text-gray-700">Shëndeti:</span> {dog.healthCondition || "—"}
                </p>
                {dog.captureRecordId && (
                  <p className="mt-2 text-xs text-gray-400">Nga kapja #{dog.captureRecordId}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!loading && dogs.length > 0 && visible.length === 0 && (
        <p className="mt-6 rounded-2xl bg-white p-8 text-center text-gray-400 shadow-sm">
          Nuk u gjet asnjë qen me këtë kërkim.
        </p>
      )}
    </div>
  );
}
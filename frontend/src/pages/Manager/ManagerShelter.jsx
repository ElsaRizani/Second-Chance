import { useEffect, useState } from "react";
import { getCurrentUser } from "../../services/authService";
import { getMyShelter } from "../../services/shelterService";

export default function ManagerShelter() {
  const user = getCurrentUser();

  const [shelter, setShelter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    getMyShelter(user.id)
      .then(setShelter)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return <p className="max-w-5xl mx-auto px-4 py-8 text-gray-500">Duke e ngarkuar strehimoren...</p>;
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-[#6B5738]">Strehimorja</h1>
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  const percent = shelter.capacity > 0 ? Math.round((shelter.dogCount / shelter.capacity) * 100) : 0;
  const freeSpots = Math.max(shelter.capacity - shelter.dogCount, 0);

  const stats = [
    { label: "Qen në strehimore", value: shelter.dogCount },
    { label: "Kapaciteti", value: shelter.capacity },
    { label: "Vende të lira", value: freeSpots },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Strehimorja</h1>
      <p className="mt-1 text-gray-500">Informatat për strehimoren për të cilën je përgjegjës.</p>

      {/* Statistikat */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-2xl font-bold text-[#6B5738]">{s.value}</p>
            <p className="mt-1 text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Të dhënat e strehimores */}
      <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">{shelter.name}</h2>

        <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500">Komuna</dt>
            <dd className="text-gray-900">{shelter.municipality}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Menaxheri</dt>
            <dd className="text-gray-900">{user.fullName}</dd>
          </div>
        </dl>

        {/* Mbushja e strehimores */}
        <div className="mt-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Mbushja</span>
            <span className="font-medium text-gray-900">
              {shelter.dogCount} / {shelter.capacity} ({percent}%)
            </span>
          </div>
          <div className="mt-2 h-3 rounded-full bg-[#F3ECDF]">
            <div
              className={`h-3 rounded-full ${percent >= 90 ? "bg-red-400" : "bg-[#C8AD7F]"}`}
              style={{ width: `${Math.min(percent, 100)}%` }}
            />
          </div>
          {percent >= 90 && (
            <p className="mt-2 text-sm font-medium text-red-600">
              Strehimorja është pothuajse plot.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
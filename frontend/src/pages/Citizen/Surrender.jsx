import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStoredUser } from "../../services/authService";
import { createSurrender, getMySurrenders } from "../../services/surrenderService";
import { getItems } from "../../services/api";

function formatDate(date) {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

function splitName(fullName = "") {
  const parts = fullName.trim().split(/\s+/);
  return { name: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
}

function validate(form) {
  const e = {};
  if (!form.name.trim()) e.name = "Emri është i detyrueshëm";
  if (!form.lastName.trim()) e.lastName = "Mbiemri është i detyrueshëm";
  if (form.reason.trim().length < 20)
    e.reason = "Shkruaj të paktën 20 karaktere: arsyen dhe disa të dhëna për qenin";
  return e;
}

export default function Surrender() {
  const user = getStoredUser();
  const initialForm = { ...splitName(user?.fullName), reason: "" };

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState(false);

  const [records, setRecords] = useState([]);
  const [allDogs, setAllDogs] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [loadError, setLoadError] = useState("");

  const loadRecords = () =>
    Promise.all([
      getMySurrenders(user.id),
      getItems("/dogs").catch(() => []),
      getItems("/shelters").catch(() => []),
    ]).then(([data, dogsData, sheltersData]) => {
      setRecords([...(Array.isArray(data) ? data : [])].sort((a, b) => b.id - a.id));
      setAllDogs(Array.isArray(dogsData) ? dogsData : []);
      setShelters(Array.isArray(sheltersData) ? sheltersData : []);
    });

  useEffect(() => {
    if (!user) return;
    loadRecords()
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
    setSaveError("");
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      await createSurrender(user.id, form);
      setSuccess(true);
      setForm({ ...form, reason: "" });
      await loadRecords();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition ${errors[field]
      ? "border-red-400 focus:ring-red-200"
      : "border-gray-300 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
    }`;

  if (!user) {
    return (
      <div className="max-w-md mx-auto mt-16 rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-gray-600">Duhet të kyçesh për të dorëzuar një qen.</p>
        <Link
          to="/Login"
          state={{ from: "/dorezo" }}
          className="mt-4 inline-block rounded-lg bg-[#C8AD7F] px-6 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition"
        >
          Kyçu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Dorëzo një qen</h1>
      <p className="mt-1 text-gray-500">
        Nuk mund ta mbash më qenin tënd? Na njofto dhe strehimorja do të kujdeset për të derisa të gjejë një
        familje të re.
      </p>

      {success && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          <svg className="h-5 w-5 shrink-0 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          Kërkesa për dorëzim u dërgua. Stafi i strehimores do të të kontaktojë.
        </div>
      )}

      {saveError && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {saveError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5 rounded-2xl bg-white p-6 md:p-8 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Emri</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} className={inputClass("name")} />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">Mbiemri</label>
            <input id="lastName" name="lastName" value={form.lastName} onChange={handleChange} className={inputClass("lastName")} />
            {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
            Arsyeja dhe të dhënat për qenin
          </label>
          <textarea
            id="reason"
            name="reason"
            rows={5}
            value={form.reason}
            onChange={handleChange}
            placeholder="P.sh. Po shpërngulem jashtë vendit. Qeni quhet Luna, është 3 vjeçe, e përzier, e vaksinuar dhe shumë e qetë me fëmijët."
            className={`${inputClass("reason")} resize-none`}
          />
          {errors.reason ? (
            <p className="mt-1 text-xs text-red-600">{errors.reason}</p>
          ) : (
            <p className="mt-1 text-xs text-gray-400">
              Përfshi emrin, moshën, racën dhe gjendjen shëndetësore të qenit, që stafi ta përgatisë strehimin.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-[#C8AD7F] py-3 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving ? "Duke u dërguar..." : "Dërgo kërkesën për dorëzim"}
        </button>
      </form>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-gray-900">Dorëzimet e mia</h2>

        {loading && <p className="mt-4 text-gray-500">Duke i ngarkuar...</p>}

        {loadError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </div>
        )}

        {!loading && !loadError && records.length === 0 && (
          <p className="mt-4 rounded-2xl bg-white p-8 text-center text-gray-400 shadow-sm">
            Nuk ke bërë ende asnjë dorëzim.
          </p>
        )}

        <div className="mt-4 space-y-4">
          {records.map((r) => {
            const matchedDog = allDogs.find((d) => {
              const linkedId =
                d.surrenderRecordId ??
                d.surrenderId ??
                d.surrender_record_id ??
                d.surrender_id;
              return linkedId != null && Number(linkedId) === Number(r.id);
            });

            const isAccepted =
              Boolean(r.accepted) ||
              Boolean(matchedDog) ||
              ["ACCEPTED", "APPROVED", "IN_SHELTER"].includes(
                String(r.status || "").toUpperCase()
              );

            const resolvedDogName = r.dogName || matchedDog?.name || "Qeni";
            const matchedShelter = shelters.find(
              (s) => Number(s.id) === Number(matchedDog?.shelterId ?? r.shelterId)
            );
            const resolvedShelterName =
              r.shelterName ||
              matchedDog?.shelterName ||
              matchedDog?.shelter?.name ||
              matchedShelter?.name;

            return (
              <div key={r.id} className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-900">Dorëzimi #{r.id}</span>
                    {isAccepted ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                        Pranuar në strehimore
                      </span>
                    ) : (
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                        Në pritje
                      </span>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">{formatDate(r.surrenderDate)}</span>
                </div>

                <p className="mt-2 text-sm text-gray-600">{r.reason}</p>

                {isAccepted && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
                    <svg className="h-4 w-4 shrink-0 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                    <span>
                      <strong>{resolvedDogName}</strong> u pranua
                      {resolvedShelterName ? <> në <strong>{resolvedShelterName}</strong></> : " në strehimore"}.
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
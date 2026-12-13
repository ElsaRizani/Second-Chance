import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCurrentUser } from "../../services/authService";
import { getCaptureRecords } from "../../services/captureService";
import { getMyShelterDogs, registerCapturedDog } from "../../services/dogService";


function formatDate(date) {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

const emptyForm = { name: "", breed: "", age: "", health: "" };

function validate(form) {
  const e = {};
  if (!form.name.trim()) e.name = "Emri është i detyrueshëm";
  if (!form.breed.trim()) e.breed = "Raca është e detyrueshme";
  const age = Number(form.age);
  if (form.age === "" || !Number.isInteger(age) || age < 0 || age > 30)
    e.age = "Mosha duhet të jetë numër i plotë nga 0 deri në 30";
  if (!form.health.trim()) e.health = "Përshkruaj gjendjen shëndetësore";
  return e;
}

export default function CapturedDogs() {
  const user = getCurrentUser();

  const [captures, setCaptures] = useState([]);
  const [registeredIds, setRegisteredIds] = useState(new Set()); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null); 
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.all([getCaptureRecords(user.id), getMyShelterDogs(user.id)])
      .then(([captureData, dogs]) => {
        setCaptures([...captureData].sort((a, b) => b.id - a.id));
        setRegisteredIds(new Set(dogs.map((d) => d.captureRecordId).filter(Boolean)));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openForm = (capture) => {
    setSelected(capture);
    setForm(emptyForm);
    setErrors({});
    setSaveError("");
    setSuccess("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
    setSaveError("");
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
      await registerCapturedDog(user.id, selected.id, form);
      setRegisteredIds((prev) => new Set(prev).add(selected.id));
      setSuccess(`${form.name.trim()} u regjistrua në strehimore.`);
      setSelected(null);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-4 py-2.5 text-gray-900 focus:outline-none focus:ring-2 transition ${
      errors[field]
        ? "border-red-400 focus:ring-red-200"
        : "border-gray-300 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
    }`;

  const pendingCount = captures.filter((c) => !registeredIds.has(c.id)).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Qentë e kapur</h1>
      <p className="mt-1 text-gray-500">
        Qentë që ekipi i ka kapur nga raportimet.
        {pendingCount > 0 && <> {pendingCount} presin të regjistrohen në strehimore.</>}
      </p>

      {loading && <p className="mt-8 text-gray-500">Duke i ngarkuar qentë e kapur...</p>}

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          <span className="flex-1">{success}</span>
          <Link to="/menaxher/qente" className="underline">
            Shiko qentë e strehimores
          </Link>
        </div>
      )}

      {!loading && !error && captures.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center text-gray-400 shadow-sm">
          Nuk ka ende qen të kapur. Shëno një raportim si të kapur te faqja Raportimet.
        </div>
      )}

      {captures.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF7F1] text-left text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Kapja #</th>
                <th className="px-5 py-3 font-medium">Foto</th>
                <th className="px-5 py-3 font-medium">Raportimi</th>
                <th className="px-5 py-3 font-medium">Vendndodhja</th>
                <th className="px-5 py-3 font-medium">Ngjyra</th>
                <th className="px-5 py-3 font-medium">Data e kapjes</th>
                <th className="px-5 py-3 font-medium">Regjistruar nga</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECDF]">
              {captures.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-4 text-gray-400">{c.id}</td>
                  <td className="px-5 py-4">
                    {c.strayReportPhotoURL ? (
                      <img src={c.strayReportPhotoURL} alt="Qeni" className="h-12 w-12 rounded-lg object-cover" />
                    ) : (
                      <div className="h-12 w-12 rounded-lg bg-[#F3ECDF]" />
                    )}
                  </td>
                  <td className="px-5 py-4 text-gray-700">#{c.strayReportId}</td>
                  <td className="px-5 py-4 font-medium text-gray-900">{c.strayReportLocation}</td>
                  <td className="px-5 py-4 text-gray-700">{c.strayReportColor ?? "—"}</td>
                  <td className="px-5 py-4 text-gray-700">{formatDate(c.captureDate)}</td>
                  <td className="px-5 py-4 text-gray-700">{c.recordedByName ?? "—"}</td>
                  <td className="px-5 py-4 text-right">
                    {registeredIds.has(c.id) ? (
                      <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                        Në strehimore
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openForm(c)}
                        className="whitespace-nowrap rounded-lg bg-[#C8AD7F] px-3 py-1.5 text-xs font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition"
                      >
                        Regjistro në strehimore
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => !saving && setSelected(null)}
        >
          <form
            onSubmit={handleSubmit}
            noValidate
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-lg"
          >
            <div>
              <h2 className="text-lg font-semibold text-[#6B5738]">Regjistro qenin në strehimore</h2>
              <p className="mt-1 text-sm text-gray-500">
                Kapja #{selected.id} · {selected.strayReportLocation}
                {selected.strayReportColor && <> · {selected.strayReportColor}</>}
              </p>
            </div>

            {saveError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {saveError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emri</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="P.sh. Max" className={inputClass("name")} />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Raca</label>
                <input name="breed" value={form.breed} onChange={handleChange} placeholder="P.sh. E përzier" className={inputClass("breed")} />
                {errors.breed && <p className="mt-1 text-xs text-red-600">{errors.breed}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mosha e vlerësuar (vjet)</label>
              <input name="age" type="number" min="0" max="30" value={form.age} onChange={handleChange} className={inputClass("age")} />
              {errors.age && <p className="mt-1 text-xs text-red-600">{errors.age}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gjendja shëndetësore</label>
              <textarea
                name="health"
                rows={3}
                value={form.health}
                onChange={handleChange}
                placeholder="P.sh. Plagë e lehtë në këmbën e pasme, ka nevojë për vaksinim."
                className={`${inputClass("health")} resize-none`}
              />
              {errors.health && <p className="mt-1 text-xs text-red-600">{errors.health}</p>}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                disabled={saving}
                className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-60"
              >
                Anulo
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#C8AD7F] px-5 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition disabled:opacity-60"
              >
                {saving ? "Duke u ruajtur..." : "Regjistro"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
import { useState } from "react";
import { getCurrentUser } from "../../services/authService";
import { createStrayReport } from "../../services/strayReportService";

const initialForm = { location: "", description: "", color: "", photoURL: "" };

const colors = [
  "Kafe",
  "E zezë",
  "E bardhë",
  "Bezhë",
  "Gri",
  "Laraman",
  "Tjetër",
];

export default function Report() {
  const user = getCurrentUser();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
    setServerError("");
    setSuccess(false);
  };

  const validate = () => {
    const e = {};
    if (form.location.trim().length < 3) e.location = "Shkruaj vendndodhjen";
    if (form.description.trim().length < 10)
      e.description = "Përshkrimi duhet të ketë të paktën 10 karaktere";
    if (!form.color) e.color = "Zgjidh ngjyrën";
    if (form.photoURL.trim() && !/^https?:\/\/\S+$/.test(form.photoURL.trim()))
      e.photoURL = "Linku duhet të fillojë me http:// ose https://";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await createStrayReport(user?.id, form);
      setSuccess(true);
      setForm(initialForm);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition ${
      errors[field]
        ? "border-red-400 focus:ring-red-200"
        : "border-gray-300 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
    }`;

  const showPreview = /^https?:\/\/\S+$/.test(form.photoURL.trim());

  return (
    <div className="max-w-2xl ">
      <h1 className="text-2xl font-bold text-[#6B5738]">Shto një raportim</h1>
      <p className="mt-1 text-gray-500">
        Ke parë një qen endacak? Na trego ku ndodhet dhe ekipi ynë do ta marrë
        në kujdes.
      </p>

      {success && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          <svg
            className="h-5 w-5 shrink-0 text-green-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
          Faleminderit! Raportimi u dërgua me sukses.
        </div>
      )}

      {serverError && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 space-y-5 rounded-2xl bg-white p-6 md:p-8 shadow-sm"
      >
        {/* Vendndodhja */}
        <div>
          <label
            htmlFor="location"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Vendndodhja
          </label>
          <input
            id="location"
            name="location"
            type="text"
            value={form.location}
            onChange={handleChange}
            placeholder="P.sh. Sheshi Skënderbeu, Prishtinë"
            className={inputClass("location")}
          />
          {errors.location && (
            <p className="mt-1 text-xs text-red-600">{errors.location}</p>
          )}
        </div>

        {/* Ngjyra */}
        <div>
          <label
            htmlFor="color"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Ngjyra e qenit
          </label>
          <select
            id="color"
            name="color"
            value={form.color}
            onChange={handleChange}
            className={`${inputClass("color")} bg-white`}
          >
            <option value="">Zgjidh ngjyrën</option>
            {colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {errors.color && (
            <p className="mt-1 text-xs text-red-600">{errors.color}</p>
          )}
        </div>

        {/* Pershkrimi */}
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Përshkrimi
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="P.sh. Qen i madhësisë mesatare, duket i plagosur në këmbë, qëndron pranë stacionit të autobusit."
            className={`${inputClass("description")} resize-none`}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description}</p>
          )}
        </div>

        {/* Foto */}
        <div>
          <label
            htmlFor="photoURL"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Linku i fotos{" "}
            <span className="font-normal text-gray-400">(opsionale)</span>
          </label>
          <input
            id="photoURL"
            name="photoURL"
            type="url"
            value={form.photoURL}
            onChange={handleChange}
            placeholder="https://..."
            className={inputClass("photoURL")}
          />
          {errors.photoURL && (
            <p className="mt-1 text-xs text-red-600">{errors.photoURL}</p>
          )}
          {showPreview && (
            <img
              key={form.photoURL}
              src={form.photoURL}
              alt="Pamje paraprake"
              className="mt-3 h-40 w-full max-w-xs rounded-lg object-cover"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#C8AD7F] py-3 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Duke u dërguar..." : "Dërgo raportimin"}
        </button>
      </form>
    </div>
  );
}

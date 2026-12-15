import { useEffect, useRef, useState } from "react";
import { createStrayReport } from "../../services/strayReportService";

const initialForm = { location: "", description: "", color: "" };

const colors = [
  "Kafe",
  "E zezë",
  "E bardhë",
  "Bezhë",
  "Gri",
  "Laraman",
  "Tjetër",
];

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function Report() {
  const [form, setForm] = useState(initialForm);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
    setServerError("");
    setSuccess(false);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    setErrors({ ...errors, photo: "" });
    setSuccess(false);

    if (!file) {
      setPhoto(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors({ ...errors, photo: "Lejohen vetëm foto JPG, PNG ose WEBP." });
      e.target.value = "";
      return;
    }
    if (file.size > MAX_SIZE) {
      setErrors({ ...errors, photo: "Fotoja nuk mund të jetë më e madhe se 5 MB." });
      e.target.value = "";
      return;
    }
    setPhoto(file);
  };

  const removePhoto = () => {
    setPhoto(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const validate = () => {
    const e = {};
    if (form.location.trim().length < 3) e.location = "Shkruaj vendndodhjen";
    if (form.description.trim().length < 10)
      e.description = "Përshkrimi duhet të ketë të paktën 10 karaktere";
    if (!form.color) e.color = "Zgjidh ngjyrën";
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
      await createStrayReport(form, photo);
      setSuccess(true);
      setForm(initialForm);
      removePhoto();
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

        <div>
          <span className="block text-sm font-medium text-gray-700 mb-1">
            Fotoja e qenit{" "}
            <span className="font-normal text-gray-400">(opsionale)</span>
          </span>

          {!preview ? (
            <label
              htmlFor="photo"
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition hover:bg-[#FAF7F1] ${
                errors.photo ? "border-red-400" : "border-[#DCC6A0]"
              }`}
            >
              <svg
                className="h-8 w-8 text-[#C8AD7F]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z"
                />
              </svg>
              <span className="text-sm font-medium text-[#6B5738]">Zgjidh një foto</span>
              <span className="text-xs text-gray-400">JPG, PNG ose WEBP, deri në 5 MB</span>
            </label>
          ) : (
            <div className="flex items-start gap-4">
              <img
                src={preview}
                alt="Pamje paraprake"
                className="h-40 w-40 rounded-lg object-cover"
              />
              <div className="flex flex-col gap-2 text-sm">
                <span className="text-gray-600 break-all">{photo?.name}</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-left font-medium text-[#6B5738] hover:underline"
                >
                  Ndrysho foton
                </button>
                <button
                  type="button"
                  onClick={removePhoto}
                  className="text-left font-medium text-red-600 hover:underline"
                >
                  Hiq foton
                </button>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            className="hidden"
          />
          {errors.photo && (
            <p className="mt-1 text-xs text-red-600">{errors.photo}</p>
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
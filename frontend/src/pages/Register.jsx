import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerCitizen } from "../services/citizenService";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  address: "",
  phone: "",
  personalId: "",
};

const fields = [
  { name: "name", label: "Emri i plotë", type: "text", placeholder: "Arben Hoxha" },
  { name: "email", label: "Email", type: "email", placeholder: "emri@shembull.com" },
  { name: "password", label: "Fjalëkalimi", type: "password", placeholder: "••••••" },
  { name: "confirmPassword", label: "Konfirmo fjalëkalimin", type: "password", placeholder: "••••••" },
  { name: "address", label: "Adresa", type: "text", placeholder: "Rr. Nëna Terezë, Prishtinë", full: true },
  { name: "phone", label: "Telefoni", type: "tel", placeholder: "044 123 456" },
  { name: "personalId", label: "Numri personal", type: "text", placeholder: "1234567890", maxLength: 10 },
];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const cleanValue = name === "personalId" ? value.replace(/\D/g, "") : value;
    setForm({ ...form, [name]: cleanValue });
    setErrors({ ...errors, [name]: "" });
    setServerError("");
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Emri është i detyrueshëm";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Email i pavlefshëm";
    if (form.password.length < 6) e.password = "Të paktën 6 karaktere";
    if (form.password !== form.confirmPassword)
      e.confirmPassword = "Fjalëkalimet nuk përputhen";
    if (!form.address.trim()) e.address = "Adresa është e detyrueshme";

    const phone = form.phone.replace(/[\s-]/g, "");
    if (!/^(\+383|00383|0)[2-4]\d{7}$/.test(phone))
      e.phone = "Formati: 044 123 456 ose +383 44 123 456";

    if (!/^\d{10}$/.test(form.personalId))
      e.personalId = "Numri personal duhet të ketë 10 shifra";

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
      await registerCitizen(form);
      navigate("/Login", { state: { registered: true } });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F1] px-4 py-10">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-8"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#6B5738]">SecondChance</h1>
          <p className="text-gray-500 mt-1">Krijo llogarinë tënde si qytetar</p>
        </div>

        {serverError && (
          <div className="mb-6 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {fields.map((f) => (
            <div key={f.name} className={f.full ? "md:col-span-2" : ""}>
              <label htmlFor={f.name} className="block text-sm font-medium text-gray-700 mb-1">
                {f.label}
              </label>
              <input
                id={f.name}
                name={f.name}
                type={f.type}
                value={form[f.name]}
                onChange={handleChange}
                placeholder={f.placeholder}
                maxLength={f.maxLength}
                inputMode={f.name === "personalId" ? "numeric" : undefined}
                className={`w-full rounded-lg border px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition ${
                  errors[f.name]
                    ? "border-red-400 focus:ring-red-200"
                    : "border-gray-300 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
                }`}
              />
              {errors[f.name] && (
                <p className="mt-1 text-xs text-red-600">{errors[f.name]}</p>
              )}
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full rounded-lg bg-[#C8AD7F] py-3 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Duke u regjistruar..." : "Regjistrohu"}
        </button>

        <p className="mt-6 text-center text-sm text-gray-600">
          Ke llogari?{" "}
          <Link to="/Login" className="font-medium text-[#6B5738] hover:underline">
            Hyr këtu
          </Link>
        </p>
      </form>
    </div>
  );
}
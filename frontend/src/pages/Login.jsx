import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { login, getRoleKey, saveStoredUser, fetchMyJobTitle } from "../services/authService";
import { useAuth } from "../useAuth";

const initialForm = { email: "", password: "" };

let redirectPath = "/home";

if (user.role === "ADMIN") {
  redirectPath = "/admin/paneli";
} else if (user.role === "STAFF") {
  redirectPath = "/staff/dashboard";
}

navigate(location.state?.from || redirectPath);

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const justRegistered = location.state?.registered;

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
    setServerError("");
  };

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Email i pavlefshëm";
    if (!form.password) e.password = "Fjalëkalimi është i detyrueshëm";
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
      const loggedIn = await login(form.email, form.password);

      // Për stafin merret pozicioni (SHELTER_MANAGER / VETERINARIAN) nga /api/staff/me/job-title
      const jobTitle = loggedIn.role === "STAFF" ? await fetchMyJobTitle() : null;
      const user = { ...loggedIn, jobTitle };

      setUser(user);        
      saveStoredUser(user); 

      navigate(location.state?.from || homeByRole[getRoleKey(user)] || "/Adoption");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition ${errors[field]
      ? "border-red-400 focus:ring-red-200"
      : "border-gray-300 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
    }`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F1] px-4 py-10">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#6B5738]">SecondChance</h1>
          <p className="text-gray-500 mt-1">Hyr në llogarinë tënde</p>
        </div>

        {justRegistered && !serverError && (
          <div className="mb-6 rounded-lg bg-[#FAF7F1] border border-[#DCC6A0] text-[#6B5738] px-4 py-3 text-sm">
            Llogaria u krijua me sukses! Tani mund të hysh.
          </div>
        )}

        {serverError && (
          <div className="mb-6 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {serverError}
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="emri@shembull.com"
              className={inputClass("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Fjalëkalimi
              </label>
              <Link
                to="/ForgotPassword"
                className="text-xs text-[#6B5738] hover:underline"
              >
                Harrove fjalëkalimin?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                placeholder="••••••"
                className={`${inputClass("password")} pr-20`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 text-sm text-gray-500 hover:text-[#6B5738]"
              >
                {showPassword ? "Fshih" : "Shfaq"}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full rounded-lg bg-[#C8AD7F] py-3 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Duke hyrë..." : "Hyr"}
        </button>

        <p className="mt-6 text-center text-sm text-gray-600">
          Nuk ke llogari?{" "}
          <Link
            to="/Register"
            className="font-medium text-[#6B5738] hover:underline"
          >
            Regjistrohu këtu
          </Link>
        </p>
      </form>
    </div>
  );
}
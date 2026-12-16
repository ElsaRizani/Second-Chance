import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../useAuth";
import { getMyProfile, updateMyProfile } from "../../services/citizenService";
import { clearStoredUser } from "../../services/authService";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";

// "044123456" -> "044 123 456"
function formatPhone(phone) {
  if (!phone) return "—";
  return /^0\d{8}$/.test(phone)
    ? phone.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3")
    : phone;
}

function initials(name) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

function validate(form) {
  const e = {};
  if (!form.fullName.trim()) e.fullName = "Emri është i detyrueshëm";
  if (!form.address.trim()) e.address = "Adresa është e detyrueshme";
  const phone = form.phone.replace(/[\s-]/g, "");
  if (!/^(\+383|00383|0)[2-4]\d{7}$/.test(phone))
    e.phone = "Formati: 044 123 456 ose +383 44 123 456";
  return e;
}

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center py-4 border-b border-[#F3ECDF] last:border-0">
      <dt className="w-40 shrink-0 text-sm font-medium text-gray-500">
        {label}
      </dt>
      <dd className="mt-1 sm:mt-0 text-gray-900">{value}</dd>
    </div>
  );
}

const inputBase =
  "w-full rounded-lg border px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition";

export default function Profile() {
  const { user, setUser, loading: authLoading, signOut } = useAuth();
  const userId = user?.id;

  const [profileState, setProfileState] = useState({
    userId: null,
    profile: null,
    error: "",
  });
  const profile = profileState.userId === userId ? profileState.profile : null;
  const error = profileState.userId === userId ? profileState.error : "";
  const loading =
    authLoading || (Boolean(userId) && profileState.userId !== userId);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: "", address: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (authLoading || !userId) return;

    let active = true;

    getMyProfile(userId)
      .then((myProfile) => {
        if (active) {
          setProfileState({ userId, profile: myProfile, error: "" });
        }
      })
      .catch((err) => {
        if (active) {
          setProfileState({ userId, profile: null, error: err.message });
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, userId]);

  const startEditing = () => {
    setForm({
      fullName: profile.fullName ?? "",
      address: profile.address ?? "",
      phone:
        formatPhone(profile.phone) === "—" ? "" : formatPhone(profile.phone),
    });
    setErrors({});
    setSaveError("");
    setSaved(false);
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setErrors({});
    setSaveError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
    setSaveError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      const updated = await updateMyProfile(user.id, profile.id, form);
      setProfileState({ userId, profile: updated, error: "" });
      setUser({ ...user, fullName: updated.fullName });

      setEditing(false);
      setSaved(true);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `${inputBase} ${
      errors[field]
        ? "border-red-400 focus:ring-red-200"
        : "border-gray-300 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
    }`;

  if (authLoading) {
    return (
      <p role="status" className="mt-8 text-gray-500">
        Duke kontrolluar sesionin...
      </p>
    );
  }

  useEffect(() => {
    if (!loading && !user) clearStoredUser();
  }, [loading, user]);

  async function handleSignOut() {
    setLogoutError("");
    
    try {
      await signOut();
      clearStoredUser();
      setIsLogoutConfirmOpen(false);
      navigate("/Home", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto mt-16 rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-gray-600">
          Duhet të kyçesh për të parë profilin tënd.
        </p>
        <Link
          to="/Login"
          state={{ from: "/profili" }}
          className="mt-4 inline-block rounded-lg bg-[#C8AD7F] px-6 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition"
        >
          Kyçu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Profili im</h1>
      <p className="mt-1 text-gray-500">Të dhënat e llogarisë tënde.</p>

      {loading && (
        <p className="mt-8 text-gray-500">Duke e ngarkuar profilin...</p>
      )}

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {saved && (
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
          Ndryshimet u ruajtën me sukses.
        </div>
      )}

      {profile && (
        <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm">
          {/* Koka e kartës */}
          <div className="flex items-center gap-4 bg-[#FAF7F1] px-6 py-6 border-b border-[#F3ECDF]">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#C8AD7F] text-xl font-bold text-[#4A3C27]">
              {initials(profile.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold text-gray-900 truncate">
                {profile.fullName}
              </h2>
              <p className="text-sm text-gray-500 truncate">{profile.email}</p>
              <span className="mt-2 inline-block rounded-full bg-[#F3ECDF] px-3 py-0.5 text-xs font-semibold text-[#6B5738]">
                Qytetar
              </span>
            </div>
            {!editing && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={startEditing}
                  className="shrink-0 rounded-lg border border-[#C8AD7F] px-4 py-2 text-sm font-semibold text-[#6B5738] hover:bg-white transition"
                >
                  Ndrysho
                </button>
                <button
                  type="button"
                  onClick={() => setIsLogoutConfirmOpen(true)}
                  className="rounded-lg border border-[#C8AD7F] px-4 py-2 text-sm font-semibold text-[#6B5738] hover:bg-[#FAF7F1] transition"
                >
                  Dil
                </button>
              </div>
            )}
          </div>

          {!editing && (
            <dl className="px-6">
              <InfoRow label="Emri i plotë" value={profile.fullName} />
              <InfoRow label="Email" value={profile.email} />
              <InfoRow label="Adresa" value={profile.address || "—"} />
              <InfoRow label="Telefoni" value={formatPhone(profile.phone)} />
            </dl>
          )}

          {/* Forma e editimit */}
          {editing && (
            <form
              onSubmit={handleSave}
              noValidate
              className="space-y-5 px-6 py-6"
            >
              {saveError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {saveError}
                </div>
              )}

              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Emri i plotë
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={handleChange}
                  className={inputClass("fullName")}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Adresa
                </label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Rr. Nëna Terezë, Prishtinë"
                  className={inputClass("address")}
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-600">{errors.address}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Telefoni
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="044 123 456"
                  className={inputClass("phone")}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className={`${inputBase} border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed`}
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400">
                Email-i nuk mund të ndryshohet. Për ndryshim, kontakto
                administratorin.
              </p>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-60"
                >
                  Anulo
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#C8AD7F] px-5 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? "Duke u ruajtur..." : "Ruaj ndryshimet"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
      <ConfirmDialog
        open={isLogoutConfirmOpen}
        title="Dil nga llogaria?"
        message="A je i sigurt që dëshiron të dalësh nga llogaria jote?"
        confirmLabel="Po, dil"
        cancelLabel="Anulo"
        danger={true}
        onConfirm={handleSignOut}
        onCancel={() => setIsLogoutConfirmOpen(false)}
      />
    </div>
  );
}

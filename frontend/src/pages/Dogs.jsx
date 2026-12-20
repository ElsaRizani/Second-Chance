import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../useAuth";
import { photoSrc } from "../services/photoUrl";

function formatAge(age) {
  if (!age || age < 1) return "Më pak se 1 vjeç";
  return `${age} vjeç`;
}

function isPendingVerificationDog(dog) {
  const st = String(dog.status || "").toUpperCase();
  if (st === "PENDING_VERIFICATION") return true;

  const health = String(dog.healthCondition || "").toLowerCase();
  return (
    health.includes("pritje") &&
    (health.includes("kontroll") ||
      health.includes("verifikim") ||
      health.includes("veterinar"))
  );
}

export default function Dogs() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [dogs, setDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");

    fetch("http://localhost:8080/api/dogs")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const visibleDogs = list.filter((dog) => {
          const st = String(dog.status || "").toUpperCase();
          if (st === "STRAY" || st === "PENDING_VERIFICATION" || st === "ADOPTED") {
            return false;
          }
          if (isPendingVerificationDog(dog)) return false;
          return true;
        });
        setDogs(visibleDogs);
      })
      .catch(() => {
        setError("Nuk mund të merren të dhënat. Provo përsëri më vonë.");
        setDogs([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAdopt = (dog) => {
    if (authLoading) return;
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    navigate("/Adoption", { state: { dogId: dog.id } });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#6B5738]">Qentë</h1>
      <p className="mt-1 text-gray-500">Qentë që presin një shtëpi të re.</p>

      {loading && <p className="mt-8 text-gray-500">Duke i ngarkuar qentë...</p>}

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && dogs.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center text-gray-400 shadow-sm">
          Për momentin nuk ka qen për adoptim.
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-6">
        {dogs.map((dog) => {
          const statusUpper = String(dog.status || "").toUpperCase();
          const pendingVerification = isPendingVerificationDog(dog);
          const canApply =
            !pendingVerification &&
            (statusUpper === "IN_SHELTER" || statusUpper === "PENDING_ADOPTION");

          return (
            <div
              key={dog.id}
              onClick={() => navigate(`/qente/${dog.id}`)}
              className="cursor-pointer flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="h-48 bg-[#F3ECDF] flex items-center justify-center overflow-hidden">
                {dog.primaryPhotoUrl ? (
                  <img
                    src={photoSrc(dog.primaryPhotoUrl)}
                    alt={dog.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <svg
                    className="h-16 w-16 text-[#C8AD7F]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75ZM4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309"
                    />
                  </svg>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-semibold text-gray-900">{dog.name}</h2>
                <p className="text-sm text-gray-500">
                  {dog.breed} · {formatAge(dog.estimatedAge)}
                </p>

                {dog.healthCondition && (
                  <p className="mt-3 text-sm text-gray-600">
                    <span className="font-medium text-gray-700">Shëndeti:</span>{" "}
                    {dog.healthCondition}
                  </p>
                )}

                {canApply ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAdopt(dog);
                    }}
                    className="mt-4 w-full rounded-lg bg-[#C8AD7F] py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] active:scale-[0.99] transition"
                  >
                    Apliko për Adoptim
                  </button>
                ) : pendingVerification ? (
                  <span className="mt-4 block w-full rounded-lg bg-yellow-100 py-2.5 text-center text-sm font-medium text-yellow-800">
                    Në pritje të verifikimit veterinar
                  </span>
                ) : (
                  <span className="mt-4 block w-full rounded-lg bg-[#F3ECDF] py-2.5 text-center text-sm font-medium text-[#6B5738]">
                    Nuk pranon aplikime
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showLoginModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setShowLoginModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-[#6B5738]">Kërkohet llogari</h2>
            <p className="mt-2 text-gray-600">
              Ju duhet të keni llogari për të aplikuar për adoptim.
            </p>

            <div className="mt-6 flex flex-col gap-2">
              <Link
                to="/Login"
                state={{ from: "/kerko-qen" }}
                className="rounded-lg bg-[#C8AD7F] py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition"
              >
                Kyçu
              </Link>
              <Link
                to="/Register"
                className="rounded-lg border border-[#C8AD7F] py-2.5 font-semibold text-[#6B5738] hover:bg-[#FAF7F1] transition"
              >
                Krijo llogari
              </Link>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="py-2 text-sm text-gray-500 hover:text-gray-700"
              >
                Mbyll
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
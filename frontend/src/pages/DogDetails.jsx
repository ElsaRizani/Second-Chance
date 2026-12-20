import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getItems } from "../services/api";
import { getDogPhotos } from "../services/dogService";
import { photoSrc } from "../services/photoUrl";
import { useAuth } from "../useAuth";

export default function DogDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { user, loading: authLoading } = useAuth();

    const [dog, setDog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mainPhoto, setMainPhoto] = useState("");
    const [photos, setPhotos] = useState([]);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [galleryIndex, setGalleryIndex] = useState(0);
    const [showLoginModal, setShowLoginModal] = useState(false);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError("");

        getItems("/dogs")
            .then((data) => {
                if (!active) return;
                const list = Array.isArray(data) ? data : [];
                const foundDog = list.find((d) => String(d.id) === String(id));
                if (!foundDog) {
                    setError("Qeni nuk u gjet në listë.");
                    setLoading(false);
                    return;
                }
                setDog(foundDog);
                setMainPhoto(foundDog.primaryPhotoUrl || "");

                getDogPhotos(id)
                    .then((photosData) => {
                        if (!active) return;
                        setPhotos(Array.isArray(photosData) ? photosData : []);
                    })
                    .catch(() => {
                        if (!active) return;
                        setPhotos([]);
                    });

                setLoading(false);
            })
            .catch(() => {
                if (!active) return;
                setError("Nuk mund të merren të dhënat.");
                setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id]);

    if (loading)
        return <div className="p-10 text-center">Duke u ngarkuar...</div>;
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;
    if (!dog) return null;

    const openGallery = () => {
        const idx = photos.findIndex(
            (p) => (p.imageUrl || p.url) === mainPhoto
        );
        setGalleryIndex(idx >= 0 ? idx : 0);
        setGalleryOpen(true);
    };

    const handleAdopt = () => {
        if (authLoading) return;
        if (!user) {
            setShowLoginModal(true);
            return;
        }
        navigate("/Adoption", { state: { dogId: dog.id } });
    };

    const statusUpper = String(dog.status || "").toUpperCase();
    const healthLower = String(dog.healthCondition || "").toLowerCase();
    const pendingByHealth =
        healthLower.includes("pritje") &&
        (healthLower.includes("kontroll") ||
            healthLower.includes("verifikim") ||
            healthLower.includes("veterinar"));

    const isInShelter = statusUpper === "IN_SHELTER";
    const isPending = statusUpper === "PENDING_ADOPTION";
    const isAdopted = statusUpper === "ADOPTED";
    const isPendingVerification =
        statusUpper === "PENDING_VERIFICATION" || pendingByHealth;

    const canApply =
        !isAdopted && !isPendingVerification && (isInShelter || isPending);

    const statusLabel = isAdopted
        ? "I adoptuar"
        : isPendingVerification
            ? "Në pritje të verifikimit veterinar"
            : isPending
                ? "Në proces adoptimi"
                : isInShelter
                    ? "Në strehimore"
                    : dog.status || "—";

    return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            <button
                onClick={() => navigate(-1)}
                className="mb-6 text-[#6B5738] hover:underline flex items-center gap-2"
            >
                <span>←</span> Kthehu mbrapa
            </button>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col">
                <div className="w-full bg-[#F3ECDF] relative flex items-center justify-center">
                    {mainPhoto ? (
                        <img
                            src={photoSrc(mainPhoto)}
                            alt={dog.name}
                            className="w-full max-h-[500px] object-contain"
                        />
                    ) : (
                        <div className="py-20 text-center">
                            <span className="text-[#C8AD7F] font-medium">
                                Fotoja nuk është shtuar ende
                            </span>
                        </div>
                    )}
                    <div
                        className={`absolute top-4 right-4 backdrop-blur px-4 py-2 rounded-full shadow-sm text-sm font-bold ${isPendingVerification
                                ? "bg-yellow-100/95 text-yellow-800"
                                : isAdopted
                                    ? "bg-gray-100/95 text-gray-700"
                                    : "bg-white/90 text-[#6B5738]"
                            }`}
                    >
                        {statusLabel}
                    </div>
                </div>

                {photos.length > 1 && (
                    <div className="px-8 md:px-12 pt-4 flex gap-3 overflow-x-auto">
                        {photos.map((photo, idx) => {
                            const src =
                                typeof photo === "string"
                                    ? photo
                                    : photo.imageUrl || photo.url;
                            return (
                                <button
                                    key={(photo?.id || src) + idx}
                                    type="button"
                                    onClick={() => setMainPhoto(src)}
                                    className={`h-16 w-20 rounded-lg overflow-hidden border-2 transition shrink-0 ${mainPhoto === src
                                            ? "border-[#6B5738]"
                                            : "border-transparent opacity-75 hover:opacity-100"
                                        }`}
                                >
                                    <img
                                        src={photoSrc(src)}
                                        alt={`${dog.name} ${idx + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="p-8 md:p-12">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                        <div>
                            <h1 className="text-4xl font-extrabold text-[#6B5738]">
                                {dog.name}
                            </h1>
                            <p className="text-lg text-gray-500 mt-2 font-medium">
                                {dog.breed} · {dog.estimatedAge} vjeç
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {photos.length > 0 && (
                                <button
                                    type="button"
                                    onClick={openGallery}
                                    className="rounded-xl border border-[#C8AD7F] bg-white px-5 py-3 font-bold text-[#6B5738] text-sm hover:bg-[#FAF7F1] transition"
                                >
                                    Të gjitha fotot ({photos.length})
                                </button>
                            )}

                            {canApply ? (
                                <button
                                    onClick={handleAdopt}
                                    className="rounded-xl bg-[#C8AD7F] px-8 py-4 font-bold text-[#4A3C27] hover:bg-[#D2BA8F] active:scale-95 transition-all shadow-md"
                                >
                                    Apliko për Adoptim
                                </button>
                            ) : (
                                <span
                                    className={`rounded-xl px-8 py-4 font-bold shadow-sm ${isPendingVerification
                                            ? "bg-yellow-100 text-yellow-800"
                                            : "bg-gray-100 text-gray-500"
                                        }`}
                                >
                                    {isAdopted
                                        ? "I adoptuar"
                                        : isPendingVerification
                                            ? "Në pritje të verifikimit veterinar"
                                            : "Nuk pranon aplikime"}
                                </span>
                            )}
                        </div>
                    </div>

                    {isPendingVerification && (
                        <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                            Ky qen është në pritje të verifikimit shëndetësor nga veterineri
                            dhe nuk mund të adoptohet derisa të konfirmohet gjendja e tij.
                        </div>
                    )}

                    {isAdopted && (
                        <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
                            Ky qen është adoptuar tashmë dhe nuk pranon më aplikime.
                        </div>
                    )}

                    <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-100 pt-8">
                        <div>
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                                Shëndeti
                            </h3>
                            <p className="text-gray-800 font-medium mt-2 text-lg">
                                {dog.healthCondition || "I panjohur"}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                                Strehimorja
                            </h3>
                            <p className="text-gray-800 font-medium mt-2 text-lg">
                                {dog.shelterName ||
                                    (dog.shelterId != null
                                        ? `Strehimorja #${dog.shelterId}`
                                        : "Pa strehimore")}
                            </p>
                        </div>
                        <div className="md:col-span-3">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                                Përshkrimi
                            </h3>
                            <p className="text-gray-600 mt-2 leading-relaxed text-lg">
                                {dog.description ||
                                    "Ky qen është në pritje të një shtëpie të re."}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {galleryOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4"
                    onClick={() => setGalleryOpen(false)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-w-4xl w-full"
                    >
                        <button
                            type="button"
                            onClick={() => setGalleryOpen(false)}
                            className="absolute -top-10 right-0 text-white text-2xl font-bold"
                        >
                            ✕
                        </button>

                        {photos.length > 0 && (
                            <img
                                src={photoSrc(
                                    typeof photos[galleryIndex] === "string"
                                        ? photos[galleryIndex]
                                        : photos[galleryIndex]?.imageUrl ||
                                        photos[galleryIndex]?.url
                                )}
                                alt={`${dog.name} ${galleryIndex + 1}`}
                                className="w-full max-h-[80vh] object-contain rounded-xl bg-black"
                            />
                        )}

                        {photos.length > 1 && (
                            <div className="mt-4 flex gap-2 justify-center overflow-x-auto">
                                {photos.map((photo, idx) => {
                                    const src =
                                        typeof photo === "string"
                                            ? photo
                                            : photo.imageUrl || photo.url;
                                    return (
                                        <button
                                            key={(photo?.id || src) + idx}
                                            type="button"
                                            onClick={() => setGalleryIndex(idx)}
                                            className={`h-16 w-20 rounded-lg overflow-hidden border-2 shrink-0 ${galleryIndex === idx
                                                    ? "border-white"
                                                    : "border-transparent opacity-60 hover:opacity-100"
                                                }`}
                                        >
                                            <img
                                                src={photoSrc(src)}
                                                alt={`${dog.name} ${idx + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {showLoginModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
                    onClick={() => setShowLoginModal(false)}
                >
                    <div
                        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-lg"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-lg font-semibold text-[#6B5738]">
                            Kërkohet llogari
                        </h2>
                        <p className="mt-2 text-gray-600">
                            Ju duhet të keni llogari për të aplikuar për adoptim.
                        </p>

                        <div className="mt-6 flex flex-col gap-2">
                            <Link
                                to="/Login"
                                state={{ from: `/qente/${id}` }}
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
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { getItems } from "../../services/api";
import { ChevronLeftIcon, PencilIcon, TrashIcon, } from "@heroicons/react/24/outline";

const extractErrorMessage = (err, fallback) => {
    const data = err?.response?.data;
    if (!data) return err?.message || fallback;
    if (typeof data === "string") return data;
    return data.message || data.error || fallback;
};

function formatStatusLabel(status) {
    switch (String(status || "").toUpperCase()) {
        case "ADOPTED":
            return "I adoptuar";
        case "IN_SHELTER":
            return "Në strehimore";
        case "IN_ADOPTION":
        case "PENDING_ADOPTION":
            return "Në proces adoptimi";
        default:
            return status || "I panjohur";
    }
}

function formatOriginLabel(dog) {
    const rawOrigin = dog?.originType
        ? String(dog.originType).trim().toUpperCase()
        : dog?.captureRecordId != null
            ? "CAPTURE"
            : dog?.surrenderRecordId != null
                ? "SURRENDER"
                : "";

    switch (rawOrigin) {
        case "CAPTURE":
            return "Kapje (Qen endacak)";
        case "SURRENDER":
            return "Dorëzim";
        case "ADMIN_MANUAL":
            return "Regjistrim direkt nga administratori";
        default:
            return dog?.originType || "E panjohur";
    }
}

export default function DogDetails( onEdit, onDelete, updateButtonText, deleteButtonText, ) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [dog, setDog] = useState(null);
    const [shelterName, setShelterName] = useState("Pa strehimore");
    const [adoptionApp, setAdoptionApp] = useState(null);
    const [mainPhoto, setMainPhoto] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [downloadingDossierPdf, setDownloadingDossierPdf] = useState(false);
    const [downloadingContractPdf, setDownloadingContractPdf] = useState(false);
    const [pdfError, setPdfError] = useState("");

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError("");
        setPdfError("");

        Promise.all([
            getItems("/dogs"),
            getItems("/shelters").catch(() => []),
            getItems("/adoptions/applications").catch(() => []),
        ])
            .then(([dogsData, sheltersData, appsData]) => {
                if (!active) return;

                const dogsList = Array.isArray(dogsData) ? dogsData : [];
                const sheltersList = Array.isArray(sheltersData) ? sheltersData : [];
                const appsList = Array.isArray(appsData) ? appsData : [];

                const foundDog = dogsList.find((d) => String(d.id) === String(id)) || null;
                if (!foundDog) {
                    setError("Qeni nuk u gjet në listë.");
                    setLoading(false);
                    return;
                }

                const matchedShelter =
                    foundDog.shelterName ||
                    sheltersList.find((s) => Number(s.id) === Number(foundDog.shelterId))?.name ||
                    (foundDog.shelterId != null ? `Strehimorja #${foundDog.shelterId}` : "Pa strehimore");

                const matchedApp =
                    appsList.find(
                        (app) =>
                            (app.dogId != null && String(app.dogId) === String(foundDog.id)) ||
                            (app.dogName &&
                                foundDog.name &&
                                String(app.dogName).trim().toLowerCase() ===
                                String(foundDog.name).trim().toLowerCase())
                    ) || null;

                setDog(foundDog);
                setShelterName(matchedShelter);
                setAdoptionApp(matchedApp);
                setMainPhoto(foundDog.photos?.[0]?.url || foundDog.photos?.[0]?.imageUrl || foundDog.photoUrl || "");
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

    const downloadPdfFile = async (endpoint, filename, setBusyState) => {
        if (!dog?.id) return;
        setBusyState(true);
        setPdfError("");
        try {
            const response = await api.get(endpoint, {
                responseType: "blob",
            });
            const blob = new Blob([response.data], { type: "application/pdf" });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setPdfError(extractErrorMessage(err, "Gabim gjatë shkarkimit të dokumentit PDF."));
        } finally {
            setBusyState(false);
        }
    };

    const handleDownloadDossierPdf = () => {
        downloadPdfFile(`/dogs/${dog.id}/profile/pdf`, `dosja-qenit-${dog.id}.pdf`, setDownloadingDossierPdf);
    };

    const handleDownloadContractPdf = () => {
        if (!adoptionApp?.id) return;
        downloadPdfFile(
            `/adoptions/${adoptionApp.id}/contract/pdf`,
            `kontrata-adoptimit-${adoptionApp.id}.pdf`,
            setDownloadingContractPdf
        );
    };

    const handleEdit = () => {
        if (onEdit) onEdit(item);
    };

    const handleDelete = () => {
        if (onDelete) onDelete(item);
    };

    if (loading) return <div className="p-10 text-center text-gray-500">Duke u ngarkuar...</div>;
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;
    if (!dog) return null;

    const isAdopted = String(dog.status || "").toUpperCase() === "ADOPTED";
    const photos = Array.isArray(dog.photos) ? dog.photos : [];
    const captureId = dog.captureRecordId ?? dog.captureRecord?.id ?? null;
    const surrenderId = dog.surrenderRecordId ?? dog.surrenderRecord?.id ?? null;

    return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            <button
                type="button"
                onClick={() => navigate(-1)}
                className="mb-6 text-[#6B5738] flex items-center gap-2 cursor-pointer"
            >
                <ChevronLeftIcon width={30}/> Kthehu mbrapa
            </button>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                <div className="w-full h-64 md:h-80 bg-[#F3ECDF] relative flex items-center justify-center">
                    {mainPhoto ? (
                        <img src={mainPhoto} alt={dog.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center">
                            <span className="text-[#C8AD7F] font-medium">Fotoja nuk është shtuar ende</span>
                        </div>
                    )}
                    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur px-4 py-2 rounded-full shadow-sm text-sm font-bold text-[#6B5738]">
                        {formatStatusLabel(dog.status)}
                    </div>
                </div>

                {photos.length > 1 && (
                    <div className="px-8 md:px-12 pt-4 flex gap-3 overflow-x-auto">
                        {photos.map((photo, idx) => {
                            const photoSrc = photo.url || photo.imageUrl;
                            return (
                                <button
                                    key={photo.id || photoSrc || idx}
                                    type="button"
                                    onClick={() => setMainPhoto(photoSrc)}
                                    className={`h-16 w-20 rounded-lg overflow-hidden border-2 transition shrink-0 ${mainPhoto === photoSrc
                                            ? "border-[#6B5738]"
                                            : "border-transparent opacity-75 hover:opacity-100"
                                        }`}
                                >
                                    <img src={photoSrc} alt={`${dog.name} ${idx + 1}`} className="w-full h-full object-cover" />
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="p-8 md:p-12 space-y-8">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Detajet e Qenit · #{dog.id}
                            </p>
                            <h1 className="text-4xl font-extrabold text-[#6B5738] mt-1">{dog.name}</h1>
                            <p className="text-lg text-gray-500 mt-2 font-medium">
                                {dog.breed || "Racë e panjohur"} · {dog.estimatedAge ?? "—"} vjeç
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={handleDownloadDossierPdf}
                                disabled={downloadingDossierPdf}
                                className="rounded-xl border border-[#C8AD7F] bg-white px-5 py-3 font-bold text-[#6B5738] text-sm hover:bg-[#FAF7F1] transition disabled:opacity-60"
                            >
                                {downloadingDossierPdf ? "Duke shkarkuar..." : "Shkarko Dosjen (PDF)"}
                            </button>

                            {isAdopted && adoptionApp?.id && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleDownloadContractPdf}
                                        disabled={downloadingContractPdf}
                                        className="rounded-xl bg-[#6B5738] px-5 py-3 font-bold text-white text-sm hover:bg-[#57462D] transition disabled:opacity-60"
                                    >
                                        {downloadingContractPdf ? "Duke shkarkuar..." : "Shkarko Kontratën (PDF)"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/adoptimet/${adoptionApp.id}`)}
                                        className="rounded-xl bg-[#FAF7F1] border border-[#E7D9BF] px-4 py-3 font-bold text-[#6B5738] text-sm hover:bg-[#F3ECDF] transition"
                                    >
                                        Aplikimi #{adoptionApp.id}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {pdfError && (
                        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                            {pdfError}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 border-t border-gray-100 pt-8">
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Gjendja Shëndetësore</h3>
                            <p className="text-gray-800 font-medium mt-1.5 text-base">
                                {dog.healthCondition || "E panjohur"}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Strehimorja</h3>
                            <p className="text-gray-800 font-medium mt-1.5 text-base">{shelterName}</p>
                        </div>
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Statusi</h3>
                            <p className="text-gray-800 font-medium mt-1.5 text-base">
                                {formatStatusLabel(dog.status)}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-[#FAF7F1] border border-[#E7D9BF] p-6 space-y-4">
                        <h2 className="text-base font-bold text-[#6B5738]">Prejardhja dhe Pranimi në Strehimore</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-700">
                            <div>
                                <span className="text-xs uppercase font-bold text-gray-400 block">Lloji i Prejardhjes</span>
                                <span className="font-semibold text-gray-900 mt-0.5 block">{formatOriginLabel(dog)}</span>
                            </div>
                            <div>
                                <span className="text-xs uppercase font-bold text-gray-400 block">Data e Pranimit</span>
                                <span className="font-semibold text-gray-900 mt-0.5 block">
                                    {dog.intakeDate || "—"}
                                </span>
                            </div>
                            <div>
                                <span className="text-xs uppercase font-bold text-gray-400 block">Regjistrimi Burimor</span>
                                <span className="font-semibold text-gray-900 mt-0.5 block">
                                    {captureId != null
                                        ? `Kapja #${captureId}`
                                        : surrenderId != null
                                            ? `Dorëzimi #${surrenderId}`
                                            : "—"}
                                </span>
                            </div>
                        </div>

                        <div>
                            <span className="text-xs uppercase font-bold text-gray-400 block">Shënime të Prejardhjes</span>
                            <p className="text-gray-700 mt-1 text-sm leading-relaxed">
                                {dog.originNotes || "Nuk ka shënime shtesë për prejardhjen e këtij qeni."}
                            </p>
                        </div>
                    </div>

                    {isAdopted && (
                        <div className="rounded-2xl bg-gray-50 border border-gray-200 p-6 space-y-3">
                            <h2 className="text-base font-bold text-[#6B5738]">Të dhënat e Adoptimit</h2>
                            {adoptionApp ? (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-700">
                                    <div>
                                        <span className="text-xs uppercase font-bold text-gray-400 block">Adoptuesi</span>
                                        <span className="font-semibold text-gray-900 mt-0.5 block">
                                            {adoptionApp.citizenName || "—"}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-xs uppercase font-bold text-gray-400 block">
                                            Data e Aplikimit
                                        </span>
                                        <span className="font-semibold text-gray-900 mt-0.5 block">
                                            {adoptionApp.applicationDate || "—"}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-xs uppercase font-bold text-gray-400 block">Aplikimi</span>
                                        <span className="font-semibold text-gray-900 mt-0.5 block">#{adoptionApp.id}</span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-600">
                                    Ky qen është shënuar si i adoptuar, por nuk u gjet një aplikim i lidhur në listën e
                                    aplikimeve.
                                </p>
                            )}
                        </div>
                    )}

                    {(onEdit || onDelete) && (
                        <div className="m-10 flex justify-center gap-30">
                            {onEdit && (
                                <button
                                    onClick={handleEdit}
                                    className="whitespace-nowrap text-[#6B5738] px-4 py-2 rounded-lg border-2 border-[#F3ECDF] font-medium hover:bg-[#F3ECDF] transition-colors flex gap-1 items-center cursor-pointer"
                                >
                                    <PencilIcon width={20} height={20} />
                                    {updateButtonText || "Edito"}
                                </button>
                            )}

                            {onDelete && (
                                <button
                                    onClick={handleDelete}
                                    className="whitespace-nowrap text-[#6B5738] px-4 py-2 rounded-lg border-2 border-[#F3ECDF] font-medium hover:bg-[#F3ECDF] transition-colors flex gap-1 items-center cursor-pointer"
                                >
                                    <TrashIcon width={20} height={20} />
                                    {deleteButtonText || "Fshij"}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
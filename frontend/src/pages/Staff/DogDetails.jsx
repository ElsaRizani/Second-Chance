import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { getItems, updateItem } from "../../services/api";
import {
    uploadDogPhoto,
    getDogPhotos,
    deleteDogPhoto,
} from "../../services/dogService";
import { photoSrc } from "../../services/photoUrl";
import {
    ChevronLeftIcon,
    PencilIcon,
    TrashIcon,
} from "@heroicons/react/24/outline";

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

export default function DogDetailsStaff({
    onEdit,
    onDelete,
    updateButtonText,
    deleteButtonText,
}) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [dog, setDog] = useState(null);
    const [shelterName, setShelterName] = useState("Pa strehimore");
    const [adoptionApp, setAdoptionApp] = useState(null);
    const [mainPhoto, setMainPhoto] = useState("");
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [downloadingDossierPdf, setDownloadingDossierPdf] = useState(false);
    const [downloadingContractPdf, setDownloadingContractPdf] = useState(false);
    const [pdfError, setPdfError] = useState("");

    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editForm, setEditForm] = useState({
        name: "",
        breed: "",
        estimatedAge: "",
        healthCondition: "",
    });
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    const [galleryOpen, setGalleryOpen] = useState(false);
    const [galleryIndex, setGalleryIndex] = useState(0);

    const loadDog = async () => {
        setLoading(true);
        setError("");
        setPdfError("");
        try {
            const [dogsData, sheltersData, appsData] = await Promise.all([
                getItems("/dogs"),
                getItems("/shelters").catch(() => []),
                getItems("/adoptions/applications").catch(() => []),
            ]);

            const dogsList = Array.isArray(dogsData) ? dogsData : [];
            const sheltersList = Array.isArray(sheltersData) ? sheltersData : [];
            const appsList = Array.isArray(appsData) ? appsData : [];

            const foundDog = dogsList.find((d) => String(d.id) === String(id)) || null;
            if (!foundDog) {
                setError("Qeni nuk u gjet në listë.");
                return;
            }

            const matchedShelter =
                foundDog.shelterName ||
                sheltersList.find((s) => Number(s.id) === Number(foundDog.shelterId))
                    ?.name ||
                (foundDog.shelterId != null
                    ? `Strehimorja #${foundDog.shelterId}`
                    : "Pa strehimore");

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
            setMainPhoto(foundDog.primaryPhotoUrl || "");

            const photoList = await getDogPhotos(id).catch(() => []);
            setPhotos(Array.isArray(photoList) ? photoList : []);
        } catch {
            setError("Nuk mund të merren të dhënat.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDog();
    }, [id]);

    const downloadPdfFile = async (endpoint, filename, setBusyState) => {
        if (!dog?.id) return;
        setBusyState(true);
        setPdfError("");
        try {
            const response = await api.get(endpoint, { responseType: "blob" });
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
            setPdfError(
                extractErrorMessage(err, "Gabim gjatë shkarkimit të dokumentit PDF.")
            );
        } finally {
            setBusyState(false);
        }
    };

    const handleDownloadDossierPdf = () => {
        downloadPdfFile(
            `/dogs/${dog.id}/profile/pdf`,
            `dosja-qenit-${dog.id}.pdf`,
            setDownloadingDossierPdf
        );
    };

    const handleDownloadContractPdf = () => {
        if (!adoptionApp?.id) return;
        downloadPdfFile(
            `/adoptions/${adoptionApp.id}/contract/pdf`,
            `kontrata-adoptimit-${adoptionApp.id}.pdf`,
            setDownloadingContractPdf
        );
    };

    const openEditModal = () => {
        if (onEdit) {
            onEdit(dog);
            return;
        }
        setEditForm({
            name: dog.name || "",
            breed: dog.breed || "",
            estimatedAge: dog.estimatedAge ?? "",
            healthCondition: dog.healthCondition || "",
        });
        setEditError("");
        setPhotoFile(null);
        setPhotoPreview(null);
        setIsEditOpen(true);
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm((prev) => ({ ...prev, [name]: value }));
        setEditError("");
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            setPhotoFile(null);
            setPhotoPreview(null);
            return;
        }
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setEditError("Lejohen vetëm foto JPG, PNG ose WEBP.");
            e.target.value = "";
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setEditError("Fotoja nuk mund të jetë më e madhe se 5 MB.");
            e.target.value = "";
            return;
        }
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        if (!editForm.name.trim()) {
            setEditError("Emri është i detyrueshëm.");
            return;
        }
        setSavingEdit(true);
        setEditError("");
        try {
            await updateItem("/dogs", dog.id, {
                name: editForm.name.trim(),
                breed: editForm.breed.trim(),
                age: Number(editForm.estimatedAge),
                health: editForm.healthCondition.trim(),
            });

            if (photoFile) {
                setUploadingPhoto(true);
                await uploadDogPhoto(dog.id, photoFile, true);
                setUploadingPhoto(false);
            }

            setIsEditOpen(false);
            await loadDog();
        } catch (err) {
            setEditError(err.message || "Gabim gjatë ruajtjes.");
        } finally {
            setSavingEdit(false);
            setUploadingPhoto(false);
        }
    };

    const handleDeletePhoto = async (photo) => {
        try {
            if (photo && typeof photo === "object" && photo.id) {
                await deleteDogPhoto(dog.id, photo.id);
                await loadDog();
                setGalleryOpen(false);
                return;
            }

            const src = typeof photo === "string" ? photo : photo?.imageUrl || photo?.url;
            if (!src) return;

            const photoList = await getDogPhotos(dog.id).catch(() => []);
            const match = Array.isArray(photoList)
                ? photoList.find((p) =>
                    typeof p === "string"
                        ? p === src
                        : p.imageUrl === src || p.url === src
                )
                : null;

            const photoId =
                match && typeof match === "object" ? match.id : null;

            if (photoId) {
                await deleteDogPhoto(dog.id, photoId);
                await loadDog();
                setGalleryOpen(false);
            } else {
                alert(
                    "Nuk mund të gjej ID-në e fotos për fshirje. Kontrollo nëse backend-i kthen ID për fotot."
                );
            }
        } catch (err) {
            alert("Gabim gjatë fshirjes së fotos: " + (err?.message || ""));
        }
    };

    const handleDelete = () => {
        if (onDelete) onDelete(dog);
    };

    const openGallery = () => {
        const idx = photos.findIndex(
            (p) => (p.imageUrl || p.url || p) === mainPhoto
        );
        setGalleryIndex(idx >= 0 ? idx : 0);
        setGalleryOpen(true);
    };

    if (loading)
        return (
            <div className="p-10 text-center text-gray-500">Duke u ngarkuar...</div>
        );
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;
    if (!dog) return null;

    const isAdopted = String(dog.status || "").toUpperCase() === "ADOPTED";
    const captureId = dog.captureRecordId ?? dog.captureRecord?.id ?? null;
    const surrenderId = dog.surrenderRecordId ?? dog.surrenderRecord?.id ?? null;

    return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            <button
                type="button"
                onClick={() => navigate(-1)}
                className="mb-6 text-[#6B5738] flex items-center gap-2 cursor-pointer"
            >
                <ChevronLeftIcon width={30} /> Kthehu mbrapa
            </button>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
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
                    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur px-4 py-2 rounded-full shadow-sm text-sm font-bold text-[#6B5738]">
                        {formatStatusLabel(dog.status)}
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
                                <div key={(photo?.id || src) + idx} className="relative shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setMainPhoto(src)}
                                        className={`h-16 w-20 rounded-lg overflow-hidden border-2 transition ${mainPhoto === src
                                            ? "border-[#6B5738]"
                                            : "border-transparent opacity-75 hover:opacity-100"
                                            }`}
                                    >
                                        <img
                                            src={photoSrc(src)}
                                            alt={`${dog.name} ${idx + 1}`}
                                            className="w-full h-full object-cover object-top"
                                        />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeletePhoto(photo);
                                        }}
                                        className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-6 h-6 text-xs font-bold flex items-center justify-center shadow"
                                        title="Fshij foton"
                                    >
                                        ✕
                                    </button>
                                </div>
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
                            <h1 className="text-4xl font-extrabold text-[#6B5738] mt-1">
                                {dog.name}
                            </h1>
                            <p className="text-lg text-gray-500 mt-2 font-medium">
                                {dog.breed || "Racë e panjohur"} · {dog.estimatedAge ?? "—"}{" "}
                                vjeç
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

                            <button
                                type="button"
                                onClick={handleDownloadDossierPdf}
                                disabled={downloadingDossierPdf}
                                className="rounded-xl border border-[#C8AD7F] bg-white px-5 py-3 font-bold text-[#6B5738] text-sm hover:bg-[#FAF7F1] transition disabled:opacity-60"
                            >
                                {downloadingDossierPdf
                                    ? "Duke shkarkuar..."
                                    : "Shkarko Dosjen (PDF)"}
                            </button>

                            {isAdopted && adoptionApp?.id && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleDownloadContractPdf}
                                        disabled={downloadingContractPdf}
                                        className="rounded-xl bg-[#6B5738] px-5 py-3 font-bold text-white text-sm hover:bg-[#57462D] transition disabled:opacity-60"
                                    >
                                        {downloadingContractPdf
                                            ? "Duke shkarkuar..."
                                            : "Shkarko Kontratën (PDF)"}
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
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                Gjendja Shëndetësore
                            </h3>
                            <p className="text-gray-800 font-medium mt-1.5 text-base">
                                {dog.healthCondition || "E panjohur"}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                Strehimorja
                            </h3>
                            <p className="text-gray-800 font-medium mt-1.5 text-base">
                                {shelterName}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                Statusi
                            </h3>
                            <p className="text-gray-800 font-medium mt-1.5 text-base">
                                {formatStatusLabel(dog.status)}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-[#FAF7F1] border border-[#E7D9BF] p-6 space-y-4">
                        <h2 className="text-base font-bold text-[#6B5738]">
                            Prejardhja dhe Pranimi në Strehimore
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-700">
                            <div>
                                <span className="text-xs uppercase font-bold text-gray-400 block">
                                    Lloji i Prejardhjes
                                </span>
                                <span className="font-semibold text-gray-900 mt-0.5 block">
                                    {formatOriginLabel(dog)}
                                </span>
                            </div>
                            <div>
                                <span className="text-xs uppercase font-bold text-gray-400 block">
                                    Data e Pranimit
                                </span>
                                <span className="font-semibold text-gray-900 mt-0.5 block">
                                    {dog.intakeDate || "—"}
                                </span>
                            </div>
                            <div>
                                <span className="text-xs uppercase font-bold text-gray-400 block">
                                    Regjistrimi Burimor
                                </span>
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
                            <span className="text-xs uppercase font-bold text-gray-400 block">
                                Shënime të Prejardhjes
                            </span>
                            <p className="text-gray-700 mt-1 text-sm leading-relaxed">
                                {dog.originNotes ||
                                    "Nuk ka shënime shtesë për prejardhjen e këtij qeni."}
                            </p>
                        </div>
                    </div>

                    {isAdopted && (
                        <div className="rounded-2xl bg-gray-50 border border-gray-200 p-6 space-y-3">
                            <h2 className="text-base font-bold text-[#6B5738]">
                                Të dhënat e Adoptimit
                            </h2>
                            {adoptionApp ? (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-700">
                                    <div>
                                        <span className="text-xs uppercase font-bold text-gray-400 block">
                                            Adoptuesi
                                        </span>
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
                                        <span className="text-xs uppercase font-bold text-gray-400 block">
                                            Aplikimi
                                        </span>
                                        <span className="font-semibold text-gray-900 mt-0.5 block">
                                            #{adoptionApp.id}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-600">
                                    Ky qen është shënuar si i adoptuar, por nuk u gjet një aplikim
                                    i lidhur në listën e aplikimeve.
                                </p>
                            )}
                        </div>
                    )}

                    <div className="m-10 flex justify-center gap-8">
                        <button
                            onClick={openEditModal}
                            className="whitespace-nowrap text-[#6B5738] px-4 py-2 rounded-lg border-2 border-[#F3ECDF] font-medium hover:bg-[#F3ECDF] transition-colors flex gap-1 items-center cursor-pointer"
                        >
                            <PencilIcon width={20} height={20} />
                            {updateButtonText || "Edito"}
                        </button>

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
                </div>
            </div>

            {isEditOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
                    onClick={() => !savingEdit && setIsEditOpen(false)}
                >
                    <form
                        onSubmit={handleSaveEdit}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-lg max-h-[90vh] overflow-y-auto"
                    >
                        <h2 className="text-lg font-semibold text-[#6B5738]">Edito Qenin</h2>

                        {editError && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {editError}
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Emri
                                </label>
                                <input
                                    name="name"
                                    value={editForm.name}
                                    onChange={handleEditChange}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Raca
                                </label>
                                <input
                                    name="breed"
                                    value={editForm.breed}
                                    onChange={handleEditChange}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Mosha (vjeç)
                            </label>
                            <input
                                name="estimatedAge"
                                type="number"
                                min="0"
                                max="30"
                                value={editForm.estimatedAge}
                                onChange={handleEditChange}
                                className="w-full rounded-lg border border-gray-300 px-4 py-2.5"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Gjendja shëndetësore
                            </label>
                            <textarea
                                name="healthCondition"
                                rows={3}
                                value={editForm.healthCondition}
                                onChange={handleEditChange}
                                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 resize-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Fotoja e profilit{" "}
                                <span className="font-normal text-gray-400">(opsionale)</span>
                            </label>
                            {photoPreview ? (
                                <div className="flex items-start gap-4">
                                    <img
                                        src={photoPreview}
                                        alt="Pamje paraprake"
                                        className="h-28 w-28 rounded-lg object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPhotoFile(null);
                                            setPhotoPreview(null);
                                        }}
                                        className="text-sm font-medium text-red-600 hover:underline"
                                    >
                                        Hiq foton
                                    </button>
                                </div>
                            ) : (
                                <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-[#DCC6A0] px-4 py-4 text-sm text-[#6B5738] hover:bg-[#FAF7F1] transition">
                                    Zgjidh një foto
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={handlePhotoChange}
                                    />
                                </label>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setIsEditOpen(false)}
                                disabled={savingEdit || uploadingPhoto}
                                className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-60"
                            >
                                Anulo
                            </button>
                            <button
                                type="submit"
                                disabled={savingEdit || uploadingPhoto}
                                className="rounded-lg bg-[#C8AD7F] px-5 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition disabled:opacity-60"
                            >
                                {savingEdit || uploadingPhoto
                                    ? uploadingPhoto
                                        ? "Duke ngarkuar foton..."
                                        : "Duke u ruajtur..."
                                    : "Ruaj"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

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
                                        <div key={(photo?.id || src) + idx} className="relative">
                                            <button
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
                                                    className="w-full h-full object-cover object-top"
                                                />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeletePhoto(photo);
                                                }}
                                                className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-6 h-6 text-xs font-bold flex items-center justify-center shadow"
                                                title="Fshij foton"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
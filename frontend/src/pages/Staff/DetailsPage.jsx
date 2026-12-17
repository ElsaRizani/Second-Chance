import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getItems } from "../../services/api";
import { ChevronLeftIcon, PencilIcon, TrashIcon, } from "@heroicons/react/24/outline";
import { photoSrc } from "../../services/photoUrl";

const FIELD_LABELS = {
    id: "ID",
    name: "Emri",
    fullName: "Emri i plotë",
    email: "Email",
    phone: "Telefoni",
    role: "Roli",
    jobTitle: "Pozita",
    breed: "Raca",
    estimatedAge: "Mosha (vjeç)",
    age: "Mosha (vjeç)",
    healthCondition: "Gjendja shëndetësore",
    health: "Gjendja shëndetësore",
    status: "Statusi",
    shelterName: "Strehimorja",
    shelterId: "ID e Strehimores",
    municipality: "Komuna",
    address: "Adresa",
    capacity: "Kapaciteti",
    managerName: "Menaxheri",
    type: "Lloji / Mjeti",
    quantity: "Sasia në stok",
    location: "Vendndodhja",
    description: "Përshkrimi",
    color: "Ngjyra",
    reason: "Arsyeja",
    createdAt: "Data e krijimit",
    date: "Data",
};

const HIDDEN_KEYS = new Set(["password", "photos", "captureRecordId", "surrenderRecordId"]);

const PHOTO_KEYS = ["photoUrl", "photoURL", "imageUrl"];

function DetailPhoto({ url, alt }) {
    const [failed, setFailed] = useState(false);
    const src = photoSrc(url);

    if (!src || failed) return null;

    return (
        <a href={src} target="_blank" rel="noreferrer" className="block bg-[#F3ECDF]">
            <img
                src={src}
                alt={alt}
                className="mx-auto max-h-96 w-full object-contain"
                onError={() => setFailed(true)}
            />
        </a>
    );
}

export default function DetailsPage({ endpoint, title, listPath, onEdit, onDelete, updateButtonText, deleteButtonText, }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        setLoading(true);
        setError("");

        Promise.all([
            getItems(endpoint),
            endpoint === "/dogs" ? getItems("/shelters").catch(() => []) : Promise.resolve([]),
        ])
            .then(([data, shelters]) => {
                const list = Array.isArray(data) ? data : [];
                const found = list.find((row) => String(row.id) === String(id));

                if (!found) {
                    setError("Rekordi nuk u gjet.");
                    setLoading(false);
                    return;
                }

                const enriched = { ...found };
                if (endpoint === "/dogs" && !enriched.shelterName && enriched.shelterId) {
                    const shelter = (Array.isArray(shelters) ? shelters : []).find(
                        (s) => Number(s.id) === Number(enriched.shelterId)
                    );
                    if (shelter) enriched.shelterName = shelter.name;
                }

                setItem(enriched);
                setLoading(false);
            })
            .catch(() => {
                setError("Nuk mund të merren të dhënat nga serveri.");
                setLoading(false);
            });
    }, [endpoint, id]);

    const handleBack = () => {
        if (window.history.length > 1) {
            navigate(-1);
        } else if (listPath) {
            navigate(listPath);
        }
    };

    const handleEdit = () => {
        if (onEdit) onEdit(item);
    };

    const handleDelete = () => {
        if (onDelete) onDelete(item);
    };

    if (loading) return <div className="p-10 text-center text-gray-500">Duke u ngarkuar...</div>;
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;
    if (!item) return null;

    const photoKey = PHOTO_KEYS.find((key) => typeof item[key] === "string" && item[key].trim());
    const photoUrl = photoKey ? item[photoKey] : null;

    const entries = Object.entries(item).filter(
        ([key, val]) =>
            !HIDDEN_KEYS.has(key) &&
            !PHOTO_KEYS.includes(key) &&
            val !== null &&
            val !== undefined &&
            typeof val !== "object"
    );

    const primaryTitle = item.name || item.fullName || item.type || `${title} #${item.id}`;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <button
                type="button"
                onClick={handleBack}
                className="mb-6 text-[#6B5738] flex items-center gap-2 font-medium cursor-pointer"
            >
                <ChevronLeftIcon width={30}/> Kthehu mbrapa
            </button>

            <div className="bg-white rounded-3xl shadow-sm border border-[#F3ECDF] overflow-hidden">
                <div className="bg-[#FAF7F1] px-8 py-6 border-b border-[#F3ECDF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#9A8462]">
                            {title} · #{item.id}
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-bold text-[#6B5738] mt-1">
                            {primaryTitle}
                        </h1>
                    </div>

                    {item.status && (
                        <span className="self-start sm:self-center rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#6B5738] border border-[#E7D9BF]">
                            {item.status}
                        </span>
                    )}
                </div>

                {photoUrl && <DetailPhoto url={photoUrl} alt={primaryTitle} />}

                <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {entries.map(([key, value]) => (
                        <div key={key} className="border-b border-gray-100 pb-3">
                            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                {FIELD_LABELS[key] || key}
                            </div>
                            <div className="text-gray-800 font-medium mt-1 text-base break-words">
                                {String(value)}
                            </div>
                        </div>
                    ))}
                </div>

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
    );
}
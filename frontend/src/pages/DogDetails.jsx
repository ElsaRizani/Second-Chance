import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getItems } from "../services/api";

export default function DogDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [dog, setDog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mainPhoto, setMainPhoto] = useState("");

    useEffect(() => {
        getItems("/dogs")
            .then((data) => {
                const foundDog = data.find(d => String(d.id) === String(id));

                if (foundDog) {
                    setDog(foundDog);
                    if (foundDog.photos && foundDog.photos.length > 0) {
                        setMainPhoto(foundDog.photos[0].url);
                    }
                    setLoading(false);
                } else {
                    getItems(`/dogs/${id}`)
                        .then(res => {
                            setDog(res);
                            if (res.photos && res.photos.length > 0) setMainPhoto(res.photos[0].url);
                            setLoading(false);
                        })
                        .catch(() => {
                            setError("Qeni nuk u gjet në listë.");
                            setLoading(false);
                        });
                }
            })
            .catch((err) => {
                setError("Nuk mund të merren të dhënat.");
                setLoading(false);
            });
    }, [id]);

    if (loading) return <div className="p-10 text-center">Duke u ngarkuar...</div>;
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;
    if (!dog) return null;

    return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            <button onClick={() => navigate(-1)} className="mb-6 text-[#6B5738] hover:underline flex items-center gap-2">
                <span>←</span> Kthehu mbrapa
            </button>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col">

                <div className="w-full h-64 md:h-80 bg-[#F3ECDF] relative flex items-center justify-center">
                    {mainPhoto ? (
                        <img src={mainPhoto} alt={dog.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center">
                            <svg className="mx-auto h-16 w-16 text-[#C8AD7F] mb-2 opacity-50" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75ZM4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309" />
                            </svg>
                            <span className="text-[#C8AD7F] font-medium">Fotoja nuk është shtuar ende</span>
                        </div>
                    )}

                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-sm text-sm font-bold text-[#6B5738]">
                        {dog.status === 'IN_SHELTER' ? 'Në Strehimore' : 'Në Proces Adoptimi'}
                    </div>
                </div>

                {dog.photos && dog.photos.length > 1 && (
                    <div className="flex gap-3 p-4 bg-gray-50 overflow-x-auto">
                        {dog.photos.map((photo) => (
                            <img
                                key={photo.id}
                                src={photo.url}
                                alt="Foto e qenit"
                                onClick={() => setMainPhoto(photo.url)}
                                className={`h-20 w-28 object-cover rounded-lg cursor-pointer border-2 transition-all ${mainPhoto === photo.url ? "border-[#C8AD7F] opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                                    }`}
                            />
                        ))}
                    </div>
                )}

                <div className="p-8 md:p-12">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                        <div>
                            <h1 className="text-4xl font-extrabold text-[#6B5738]">{dog.name}</h1>
                            <p className="text-lg text-gray-500 mt-2 font-medium">
                                {dog.breed} · {dog.estimatedAge} vjeç
                                {dog.applicantsCount > 0 && (
                                    <span className="ml-3 text-sm text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded-md">
                                        {dog.applicantsCount} aplikime
                                    </span>
                                )}
                            </p>
                        </div>

                        {dog.status === "IN_SHELTER" ? (
                            <button
                                onClick={() => navigate("/Adoption", { state: { dogId: dog.id } })}
                                className="rounded-xl bg-[#C8AD7F] px-8 py-4 font-bold text-[#4A3C27] hover:bg-[#D2BA8F] active:scale-95 transition-all shadow-md"
                            >
                                Apliko për Adoptim
                            </button>
                        ) : (
                            <span className="rounded-xl bg-gray-100 px-8 py-4 font-bold text-gray-500 shadow-sm">
                                Nuk pranon aplikime
                            </span>
                        )}
                    </div>

                    <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-100 pt-8">
                        <div>
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Shëndeti</h3>
                            <p className="text-gray-800 font-medium mt-2 text-lg">{dog.healthCondition || "I panjohur"}</p>
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Strehimorja</h3>
                            <p className="text-gray-800 font-medium mt-2 text-lg">{dog.shelterName || "E panjohur"}</p>
                        </div>
                        <div className="md:col-span-3">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Përshkrimi</h3>
                            <p className="text-gray-600 mt-2 leading-relaxed text-lg">{dog.description || "Ky qen është në pritje të një shtëpie të re."}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
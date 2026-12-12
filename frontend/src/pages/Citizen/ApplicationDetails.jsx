import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getItems } from "../../services/api";

export default function ApplicationDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getItems("/adoptions/applications")
            .then((data) => {
                const foundApp = data.find(app => String(app.id) === String(id));
                setApplication(foundApp);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [id]);

    if (loading) return <div className="p-10 text-center text-gray-500">Duke u ngarkuar...</div>;
    if (!application) return <div className="p-10 text-center text-red-500">Aplikimi nuk u gjet.</div>;

    return (
        <div className="max-w-3xl mx-auto px-4 py-10">
            <button onClick={() => navigate(-1)} className="mb-6 text-[#6B5738] hover:underline flex items-center gap-2">
                ← Kthehu mbrapa
            </button>

            <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-[#6B5738]">Detajet e Aplikimit</h1>
                        <p className="text-gray-500 mt-1">Për qenin: {application.dogName}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-bold ${application.status === "DOREZUAR" ? "bg-yellow-100 text-yellow-800" :
                            application.status === "PRANUAR" ? "bg-green-100 text-green-800" :
                                "bg-red-100 text-red-800"
                        }`}>
                        {application.status === "DOREZUAR" ? "Në pritje" :
                            application.status === "PRANUAR" ? "Pranuar" : "Refuzuar"}
                    </span>
                </div>

                <div className="space-y-6">
                    <div>
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Data e Aplikimit</h3>
                        <p className="text-gray-800 font-medium mt-1 text-lg">{application.applicationDate}</p>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Aplikuesi</h3>
                        <p className="text-gray-800 font-medium mt-1 text-lg">{application.citizenName}</p>
                    </div>

                    <div className="bg-[#FAF7F1] p-6 rounded-xl border border-[#E7D9BF]">
                        <h3 className="text-md font-bold text-[#6B5738] mb-4">Përgjigjet e Formularit</h3>

                        <div className="space-y-4 text-sm text-gray-700">
                            <div>
                                <span className="font-semibold block mb-1">Pse dëshironi të adoptoni këtë qen?</span>
                                <p className="bg-white p-3 rounded-lg border border-gray-200">Ky është një shembull i tekstit që ka shkruar qytetari...</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="font-semibold block mb-1">A ka hapësirë të jashtme?</span>
                                    <p>Po</p>
                                </div>
                                <div>
                                    <span className="font-semibold block mb-1">A ka kafshë të tjera?</span>
                                    <p>Jo</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
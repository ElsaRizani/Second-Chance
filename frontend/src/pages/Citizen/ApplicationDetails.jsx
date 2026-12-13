import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { getItems } from "../../services/api";
import { useAuth } from "../../useAuth";

export default function ApplicationDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const canReview =
        user?.role === "ADMIN" ||
        user?.role === "SHELTER_MANAGER" ||
        user?.jobTitle === "SHELTER_MANAGER";

    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [feePaid, setFeePaid] = useState(true);

    const fetchApplication = () => {
        setLoading(true);
        getItems("/adoptions/applications")
            .then((data) => {
                const foundApp = (Array.isArray(data) ? data : []).find(
                    (app) => String(app.id) === String(id)
                );
                setApplication(foundApp || null);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchApplication();
    }, [id]);

    const handleApprove = async () => {
        if (!window.confirm("Aprovo këtë aplikim?")) return;
        setSubmitting(true);
        try {
            await api.post("/adoptions/approve", {
                applicationId: application.id,
                feePaid: feePaid,
            });
            alert("Aplikimi u aprovua!");
            fetchApplication();
        } catch (err) {
            alert("Gabim: " + (err.response?.data?.message || err.response?.data || err.message));
        } finally {
            setSubmitting(false);
        }
    };

    const handleReject = async () => {
        if (!window.confirm("Refuzo këtë aplikim?")) return;
        setSubmitting(true);
        try {
            await api.post(`/adoptions/${application.id}/reject`);
            alert("Aplikimi u refuzua.");
            fetchApplication();
        } catch (err) {
            alert("Gabim: " + (err.response?.data?.message || err.response?.data || err.message));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-500">Duke u ngarkuar...</div>;
    if (!application) return <div className="p-10 text-center text-red-500">Aplikimi nuk u gjet.</div>;

    return (
        <div className="max-w-3xl mx-auto px-4 py-10">
            <button
                onClick={() => navigate(-1)}
                className="mb-6 text-[#6B5738] hover:underline flex items-center gap-2"
            >
                ← Kthehu mbrapa
            </button>

            <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-[#6B5738]">
                            Detajet e Aplikimit #{application.id}
                        </h1>
                        <p className="text-gray-500 mt-1">Për qenin: {application.dogName || "-"}</p>
                    </div>
                    <span
                        className={`px-4 py-2 rounded-full text-sm font-bold ${application.status === "DOREZUAR"
                                ? "bg-yellow-100 text-yellow-800"
                                : application.status === "PRANUAR"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                            }`}
                    >
                        {application.status === "DOREZUAR"
                            ? "Në pritje"
                            : application.status === "PRANUAR"
                                ? "Pranuar"
                                : "Refuzuar"}
                    </span>
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                                Data e Aplikimit
                            </h3>
                            <p className="text-gray-800 font-medium mt-1 text-lg">
                                {application.applicationDate || "-"}
                            </p>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                                Aplikuesi
                            </h3>
                            <p className="text-gray-800 font-medium mt-1 text-lg">
                                {application.citizenName || "-"}
                            </p>
                        </div>
                    </div>

                    <div className="bg-[#FAF7F1] p-6 rounded-xl border border-[#E7D9BF]">
                        <h3 className="text-md font-bold text-[#6B5738] mb-4">Përgjigjet e Formularit</h3>

                        <div className="space-y-4 text-sm text-gray-700">
                            <div>
                                <span className="font-semibold block mb-1">
                                    Pse dëshironi të adoptoni këtë qen?
                                </span>
                                <p className="bg-white p-3 rounded-lg border border-gray-200">
                                    {application.reason || "Nuk është shënuar arsye."}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="font-semibold block mb-1">A ka hapësirë të jashtme?</span>
                                    <p>{application.hasYard === true ? "Po" : application.hasYard === false ? "Jo" : "-"}</p>
                                </div>
                                <div>
                                    <span className="font-semibold block mb-1">A ka kafshë të tjera?</span>
                                    <p>{application.hasOtherPets === true ? "Po" : application.hasOtherPets === false ? "Jo" : "-"}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {canReview && application.status === "DOREZUAR" && (
                        <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={feePaid}
                                    onChange={(e) => setFeePaid(e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-[#6B5738] focus:ring-[#C8AD7F]"
                                />
                                Tarifa e adoptimit është paguar
                            </label>

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={handleReject}
                                    className="rounded-lg border border-red-300 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 transition disabled:opacity-60"
                                >
                                    Refuzo
                                </button>
                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={handleApprove}
                                    className="rounded-lg bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700 transition disabled:opacity-60"
                                >
                                    {submitting ? "Duke procesuar..." : "Aprovo"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
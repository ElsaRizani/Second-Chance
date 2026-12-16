import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import api, { getItems } from "../../services/api";
import { useAuth } from "../../useAuth";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";

const INTERNAL_ROLES = ["ADMIN", "SHELTER_MANAGER", "STAFF"];

const extractErrorMessage = (err, fallback) => {
    const data = err?.response?.data;
    if (!data) return err?.message || fallback;
    if (typeof data === "string") return data;
    return data.message || data.error || fallback;
};

function resolveShelterName(app, dog, shelters) {
    if (app?.shelterName) return app.shelterName;
    if (!dog) return "E panjohur";
    if (dog.shelterName) return dog.shelterName;
    if (dog.shelterId != null) {
        const match = shelters.find((s) => Number(s.id) === Number(dog.shelterId));
        if (match?.name) return match.name;
        return `Strehimorja #${dog.shelterId}`;
    }
    return "E panjohur";
}

export default function ApplicationDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user, loading: authLoading } = useAuth();

    const [application, setApplication] = useState(null);
    const [dog, setDog] = useState(null);
    const [shelterName, setShelterName] = useState("E panjohur");
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [downloadingPdf, setDownloadingPdf] = useState(false);
    const [feePaid, setFeePaid] = useState(true);
    const [feedbackError, setFeedbackError] = useState("");
    const [feedbackSuccess, setFeedbackSuccess] = useState(() =>
        location.state?.contractJustCreated ? "Kontrata u krijua dhe qeni u shënua si i adoptuar." : ""
    );

    const isInternalUser = Boolean(user?.role && INTERNAL_ROLES.includes(String(user.role).toUpperCase()));

    const fetchApplication = useCallback(() => {
        if (authLoading) return;

        if (!user?.id) {
            setApplication(null);
            setDog(null);
            setShelterName("E panjohur");
            setLoading(false);
            return;
        }

        setLoading(true);
        Promise.all([
            getItems("/adoptions/applications").catch(() => []),
            getItems("/dogs").catch(() => []),
            getItems("/shelters").catch(() => []),
        ])
            .then(([appsData, dogsData, sheltersData]) => {
                const appsList = Array.isArray(appsData) ? appsData : [];
                const dogsList = Array.isArray(dogsData) ? dogsData : [];
                const sheltersList = Array.isArray(sheltersData) ? sheltersData : [];

                const foundApp = appsList.find((app) => {
                    if (String(app.id) !== String(id)) return false;
                    if (isInternalUser) return true;
                    return app.citizenId != null && String(app.citizenId) === String(user.id);
                });

                if (!foundApp) {
                    setApplication(null);
                    setDog(null);
                    setShelterName("E panjohur");
                    setLoading(false);
                    return;
                }

                const matchedDog =
                    dogsList.find((d) => foundApp.dogId != null && String(d.id) === String(foundApp.dogId)) ||
                    dogsList.find(
                        (d) =>
                            foundApp.dogName &&
                            String(d.name || "").trim().toLowerCase() ===
                            String(foundApp.dogName).trim().toLowerCase()
                    ) ||
                    null;

                setApplication(foundApp);
                setDog(matchedDog);
                setShelterName(resolveShelterName(foundApp, matchedDog, sheltersList));
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [id, user, authLoading, isInternalUser]);

    useEffect(() => {
        fetchApplication();
    }, [fetchApplication]);

    const isDogAdopted = String(dog?.status || "").toUpperCase() === "ADOPTED";
    const isContractFinalized = isDogAdopted || Boolean(location.state?.contractJustCreated);

    const handleApprove = async () => {
        if (!application?.id) return;
        setActionLoading(true);
        setFeedbackError("");
        setFeedbackSuccess("");
        try {
            await api.post("/adoptions/approve", {
                applicationId: Number(application.id),
                feePaid,
            });
            setFeedbackSuccess("Aplikimi u aprovua dhe aplikimet e tjera në pritje për këtë qen u refuzuan.");
            fetchApplication();
        } catch (err) {
            setFeedbackError(extractErrorMessage(err, "Gabim gjatë aprovimit të aplikimit."));
        } finally {
            setActionLoading(false);
        }
    };

    const handleGoToContract = () => {
        if (!application?.id || actionLoading || isContractFinalized) return;
        navigate(`/adoptimet/${application.id}/kontrata`, {
            state: {
                application,
                dog,
                shelterName,
                feePaid,
            },
        });
    };

    const handleDownloadContractPdf = async () => {
        if (!application?.id || downloadingPdf) return;
        setDownloadingPdf(true);
        setFeedbackError("");
        try {
            const response = await api.get(`/adoptions/${application.id}/contract/pdf`, {
                responseType: "blob",
            });
            const blob = new Blob([response.data], { type: "application/pdf" });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `kontrata-adoptimit-${application.id}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setFeedbackError(extractErrorMessage(err, "Gabim gjatë shkarkimit të PDF-së së kontratës."));
        } finally {
            setDownloadingPdf(false);
        }
    };

    const handleReject = async () => {
        if (!application?.id) return;
        setActionLoading(true);
        setFeedbackError("");
        setFeedbackSuccess("");
        try {
            await api.post(`/adoptions/${application.id}/reject`);
            setFeedbackSuccess("Aplikimi u refuzua.");
            fetchApplication();
        } catch (err) {
            setFeedbackError(extractErrorMessage(err, "Gabim gjatë refuzimit të aplikimit."));
        } finally {
            setActionLoading(false);
        }
    };

    if (loading || authLoading) {
        return <div className="p-10 text-center text-gray-500">Duke u ngarkuar...</div>;
    }

    if (!application) {
        return <div className="p-10 text-center text-red-500">Aplikimi nuk u gjet.</div>;
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-10">
            <button
                type="button"
                onClick={() => navigate(isInternalUser ? "/adoptimet" : "/aplikimet-e-mia")}
                className="mb-6 text-[#6B5738] flex items-center gap-2 cursor-pointer"
            >
                <ChevronLeftIcon width={30}/> Kthehu mbrapa
            </button>

            <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-[#6B5738]">
                            Detajet e Aplikimit #{application.id}
                        </h1>
                        <p className="text-gray-500 mt-1">Për qenin: {application.dogName || "-"}</p>
                        <p className="text-sm text-[#6B5738] font-medium mt-0.5">
                            Strehimorja: {shelterName}
                        </p>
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

                {feedbackError && (
                    <div className="mb-6 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                        {feedbackError}
                    </div>
                )}

                {feedbackSuccess && (
                    <div className="mb-6 rounded-lg bg-green-50 border border-green-200 text-green-800 px-4 py-3 text-sm">
                        {feedbackSuccess}
                    </div>
                )}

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

                    {isInternalUser && application.status === "DOREZUAR" && (
                        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <label className="flex items-center gap-2 text-sm text-gray-700">
                                <input
                                    type="checkbox"
                                    checked={feePaid}
                                    onChange={(e) => setFeePaid(e.target.checked)}
                                    disabled={actionLoading}
                                    className="rounded border-gray-300 text-[#6B5738] focus:ring-[#C8AD7F]"
                                />
                                Tarifa e adoptimit e paguar
                            </label>

                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={handleReject}
                                    disabled={actionLoading}
                                    className="px-5 py-2.5 rounded-lg border border-red-300 text-red-700 font-semibold text-sm hover:bg-red-50 transition disabled:opacity-60"
                                >
                                    {actionLoading ? "Duke procesuar..." : "Refuzo"}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleApprove}
                                    disabled={actionLoading}
                                    className="px-5 py-2.5 rounded-lg bg-[#C8AD7F] text-[#4A3C27] font-semibold text-sm hover:bg-[#D2BA8F] transition disabled:opacity-60"
                                >
                                    {actionLoading ? "Duke procesuar..." : "Prano Aplikimin"}
                                </button>
                            </div>
                        </div>
                    )}

                    {isInternalUser && application.status === "PRANUAR" && !isContractFinalized && (
                        <div className="pt-4 border-t border-gray-100 flex justify-end">
                            <button
                                type="button"
                                onClick={handleGoToContract}
                                disabled={actionLoading}
                                className="px-5 py-2.5 rounded-lg bg-[#6B5738] text-white font-semibold text-sm hover:bg-[#57462D] transition disabled:opacity-60"
                            >
                                Krijo Kontratën
                            </button>
                        </div>
                    )}

                    {isInternalUser && application.status === "PRANUAR" && isContractFinalized && (
                        <div className="pt-4 border-t border-gray-100 rounded-xl bg-[#FAF7F1] p-4 border border-[#E7D9BF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="text-sm text-[#6B5738]">
                                <span className="font-semibold block">Kontrata e finalizuar</span>
                                Qeni <strong>{application.dogName}</strong> është shënuar si i adoptuar dhe ndodhet te skeda <strong>Qentë e Adoptuar</strong>.
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleDownloadContractPdf}
                                    disabled={downloadingPdf}
                                    className="px-4 py-2 rounded-lg bg-[#6B5738] text-white font-semibold text-xs hover:bg-[#57462D] transition whitespace-nowrap disabled:opacity-60"
                                >
                                    {downloadingPdf ? "Duke shkarkuar..." : "Shkarko Kontratën (PDF)"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate("/qente")}
                                    className="px-4 py-2 rounded-lg bg-[#C8AD7F] text-[#4A3C27] font-semibold text-xs hover:bg-[#D2BA8F] transition whitespace-nowrap"
                                >
                                    Shko te Qentë
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
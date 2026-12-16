import { useState, useEffect } from "react";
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

export default function AdoptionContractPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user, loading: authLoading } = useAuth();

    const stateApp = location.state?.application || null;
    const stateDog = location.state?.dog || null;
    const stateShelterName = location.state?.shelterName || "";

    const [application, setApplication] = useState(stateApp);
    const [dog, setDog] = useState(stateDog);
    const [shelterName, setShelterName] = useState(stateShelterName || "E panjohur");
    const [loading, setLoading] = useState(!stateApp);

    const [contractDate, setContractDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [feePaid, setFeePaid] = useState(
        location.state?.feePaid !== undefined ? Boolean(location.state.feePaid) : true
    );
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const isInternalUser = Boolean(user?.role && INTERNAL_ROLES.includes(String(user.role).toUpperCase()));

    useEffect(() => {
        if (authLoading) return;
        if (application) return;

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

                const foundApp = appsList.find((app) => String(app.id) === String(id)) || null;
                const matchedDog = foundApp
                    ? dogsList.find((d) => foundApp.dogId != null && String(d.id) === String(foundApp.dogId)) ||
                    dogsList.find(
                        (d) =>
                            foundApp.dogName &&
                            String(d.name || "").trim().toLowerCase() ===
                            String(foundApp.dogName).trim().toLowerCase()
                    ) ||
                    null
                    : null;

                const matchedShelter =
                    foundApp?.shelterName ||
                    matchedDog?.shelterName ||
                    sheltersList.find((s) => Number(s.id) === Number(matchedDog?.shelterId))?.name ||
                    "E panjohur";

                setApplication(foundApp);
                setDog(matchedDog);
                setShelterName(matchedShelter);
            })
            .finally(() => setLoading(false));
    }, [id, authLoading, application]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!application?.id || submitting) return;

        setSubmitting(true);
        setError("");
        try {
            await api.post("/adoptions/contract", {
                applicationId: Number(application.id),
                feePaid,
                contractDate: contractDate || null,
                notes: notes.trim() || null,
            });
            navigate(`/adoptimet/${application.id}`, {
                replace: true,
                state: { contractJustCreated: true },
            });
        } catch (err) {
            setError(extractErrorMessage(err, "Gabim gjatë krijimit të kontratës."));
            setSubmitting(false);
        }
    };

    if (loading || authLoading) {
        return <div className="p-10 text-center text-gray-500">Duke u ngarkuar...</div>;
    }

    if (!isInternalUser) {
        return <div className="p-10 text-center text-red-500">Nuk keni qasje në këtë faqe.</div>;
    }

    if (!application) {
        return <div className="p-10 text-center text-red-500">Aplikimi nuk u gjet.</div>;
    }

    const isDogAdopted = String(dog?.status || "").toUpperCase() === "ADOPTED";
    const canCreateContract = application.status === "PRANUAR" && !isDogAdopted;

    return (
        <div className="max-w-3xl mx-auto px-4 py-10">
            <button
                type="button"
                onClick={() => navigate(`/adoptimet/${application.id}`)}
                className="mb-6 text-[#6B5738] hover:underline flex items-center gap-2"
            >
                <ChevronLeftIcon width={30}/> Kthehu mbrapa
            </button>

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100 space-y-6"
            >
                <div>
                    <h1 className="text-2xl font-bold text-[#6B5738]">
                        Kontrata e Adoptimit — Aplikimi #{application.id}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Qeni: <strong className="text-gray-800">{application.dogName || dog?.name || "-"}</strong> ·
                        Aplikuesi: <strong className="text-gray-800">{application.citizenName || "-"}</strong>
                    </p>
                    <p className="text-sm text-[#6B5738] font-medium mt-0.5">
                        Strehimorja: {shelterName}
                    </p>
                </div>

                {!canCreateContract && (
                    <div className="rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 text-sm">
                        {isDogAdopted
                            ? "Kontrata për këtë adoptim është finalizuar tashmë."
                            : "Kontrata mund të krijohet vetëm për aplikimet e pranuara."}
                    </div>
                )}

                {error && (
                    <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Data e kontratës
                        </label>
                        <input
                            type="date"
                            value={contractDate}
                            onChange={(e) => setContractDate(e.target.value)}
                            disabled={submitting || !canCreateContract}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
                        />
                    </div>

                    <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                checked={feePaid}
                                onChange={(e) => setFeePaid(e.target.checked)}
                                disabled={submitting || !canCreateContract}
                                className="rounded border-gray-300 text-[#6B5738] focus:ring-[#C8AD7F]"
                            />
                            Tarifa e adoptimit e paguar
                        </label>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Kushte / Shënime të kontratës
                    </label>
                    <textarea
                        rows={4}
                        maxLength={1000}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        disabled={submitting || !canCreateContract}
                        placeholder="Shkruani detaje ose kushte shtesë të kontratës..."
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
                    />
                    <div className="text-right text-xs text-gray-400 mt-1">
                        {notes.length}/1000
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(`/adoptimet/${application.id}`)}
                        disabled={submitting}
                        className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition disabled:opacity-60"
                    >
                        Anulo
                    </button>
                    {canCreateContract && (
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-5 py-2.5 rounded-lg bg-[#6B5738] text-white font-semibold text-sm hover:bg-[#57462D] transition disabled:opacity-60"
                        >
                            {submitting ? "Duke ruajtur kontratën..." : "Ruaj Kontratën & Përfundo Adoptimin"}
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}
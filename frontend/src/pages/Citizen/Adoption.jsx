import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../useAuth";

export default function Adoption() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();

    const rawDogId =
        location.state?.dogId ||
        new URLSearchParams(location.search).get("dogId");
    const dogId = rawDogId ? Number(rawDogId) : null;

    const [form, setForm] = useState({
        reason: "",
        hasYard: "false",
        hasOtherPets: "false",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!dogId) {
            setError("Nuk zgjodhët asnjë qen për adoptim.");
            return;
        }
        if (!user?.id) {
            setError("Duhet të jeni të kyçur për të aplikuar.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            await api.post(
                "/adoptions/apply",
                {
                    dogId,
                    citizenId: user.id,
                    reason: form.reason,
                    hasYard: form.hasYard === "true",
                    hasOtherPets: form.hasOtherPets === "true",
                },
                {
                    headers: {
                        "X-User-Id": user.id,
                    },
                }
            );

            alert("Aplikimi juaj u dërgua me sukses! Stafi do t'ju kontaktojë.");
            navigate("/kerko-qen");
        } catch (err) {
            const data = err.response?.data;
            const message =
                typeof data === "string"
                    ? data
                    : data?.error ||
                    data?.message ||
                    err.message ||
                    "Gabim gjatë dërgimit të aplikimit.";
            setError(String(message));
        } finally {
            setLoading(false);
        }
    };

    if (!dogId) {
        return (
            <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-xl shadow text-center">
                <p className="text-red-500">Nuk zgjodhët asnjë qen për adoptim.</p>
                <button
                    onClick={() => navigate("/kerko-qen")}
                    className="mt-4 text-[#6B5738] underline"
                >
                    Kthehu te qentë
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto mt-10 p-8 bg-white rounded-2xl shadow-sm border border-gray-100">
            <h1 className="text-2xl font-bold text-[#6B5738] mb-2">
                Aplikim për Adoptim
            </h1>
            <p className="text-gray-500 mb-6">
                Plotësoni formularin më poshtë për të aplikuar zyrtarisht.
            </p>

            {error && (
                <div className="mb-6 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Pse dëshironi të adoptoni këtë qen?
                    </label>
                    <textarea
                        name="reason"
                        value={form.reason}
                        onChange={handleChange}
                        required
                        rows="3"
                        placeholder="Shpjegoni shkurtimisht arsyen tuaj..."
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            A keni hapësirë të jashtme (oborr)?
                        </label>
                        <select
                            name="hasYard"
                            value={form.hasYard}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]"
                        >
                            <option value="false">Jo</option>
                            <option value="true">Po</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            A keni kafshë të tjera?
                        </label>
                        <select
                            name="hasOtherPets"
                            value={form.hasOtherPets}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]"
                        >
                            <option value="false">Jo</option>
                            <option value="true">Po</option>
                        </select>
                    </div>
                </div>

                <div className="pt-6 border-t border-gray-100">
                    <button
                        type="submit"
                        disabled={loading || authLoading}
                        className="w-full rounded-lg bg-[#C8AD7F] py-3 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition disabled:opacity-60"
                    >
                        {loading ? "Duke dërguar..." : "Dërgo Aplikimin"}
                    </button>
                </div>
            </form>
        </div>
    );
}
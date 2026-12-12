import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getItems } from "../../services/api";
import { useAuth } from "../../useAuth";
import { useNavigate } from "react-router-dom";

export default function MyApplications() {
    const { user } = useAuth();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        getItems("/adoptions/applications")
            .then((data) => {
                const myApps = data.filter(app => String(app.citizenId) === String(user?.id));
                setApplications(myApps);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Gabim:", err);
                setLoading(false);
            });
    }, [user]);

    if (loading) return <div className="p-10 text-center text-gray-500">Duke u ngarkuar...</div>;

    return (
        <div className="max-w-6xl mx-auto px-4 py-10">
            <h1 className="text-2xl font-bold text-[#6B5738] mb-2">Aplikimet e Mia</h1>
            <p className="text-gray-500 mb-8">Ndiqni statusin e aplikimeve tuaja për adoptim.</p>

            {applications.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-2xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 mb-4">Nuk keni aplikuar për asnjë qen ende.</p>
                    <Link to="/kerko-qen" className="bg-[#C8AD7F] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#b59b6f] transition">
                        Shiko Qentë
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {applications.map((app) => (
                        <div
                            key={app.id}
                            onClick={() => navigate(`/aplikimet-e-mia/${app.id}`)}
                            className="cursor-pointer bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col"
                        >
                            <div className="p-4 bg-[#FAF7F1] border-b border-[#E7D9BF] flex justify-between items-center">
                                <span className="text-sm text-gray-500 font-medium">Data: {app.applicationDate}</span>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${app.status === "DOREZUAR" ? "bg-yellow-100 text-yellow-800" :
                                    app.status === "PRANUAR" ? "bg-green-100 text-green-800" :
                                        "bg-red-100 text-red-800"
                                    }`}>
                                    {app.status === "DOREZUAR" ? "Në pritje" :
                                        app.status === "PRANUAR" ? "Pranuar" : "Refuzuar"}
                                </span>
                            </div>

                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="h-16 w-16 bg-[#F3ECDF] rounded-full flex items-center justify-center text-[#C8AD7F]">
                                        <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75ZM4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{app.dogName}</h3>
                                        <p className="text-sm text-gray-500">Aplikim për Adoptim</p>
                                    </div>
                                </div>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/aplikimet-e-mia/${app.id}`);
                                    }}
                                    className="w-full bg-[#F3ECDF] text-[#6B5738] py-2 rounded-lg font-medium hover:bg-[#E7D9BF] transition"
                                >
                                    Shiko Detajet e Aplikimit
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
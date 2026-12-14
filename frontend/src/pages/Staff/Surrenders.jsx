import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getItems, createItem } from "../../services/api";
import { useAuth } from "../../useAuth";

export default function Surrenders() {
    const { user } = useAuth();
    const [surrenders, setSurrenders] = useState([]);
    const [shelters, setShelters] = useState([]);
    const [registeredSurrenderIds, setRegisteredSurrenderIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSurrender, setSelectedSurrender] = useState(null);

    const fetchData = () => {
        setLoading(true);
        Promise.all([
            getItems("/surrender-records"),
            getItems("/shelters"),
            getItems("/dogs").catch(() => [])
        ])
            .then(([surrendersData, sheltersData, dogsData]) => {
                setSurrenders(Array.isArray(surrendersData) ? surrendersData : []);
                setShelters(Array.isArray(sheltersData) ? sheltersData : []);

                const regIds = new Set(
                    (Array.isArray(dogsData) ? dogsData : [])
                        .map((d) =>
                            d.surrenderRecordId ??
                            d.surrenderId ??
                            d.surrender_record_id ??
                            d.surrender_id
                        )
                        .filter(Boolean)
                        .map(Number)
                );

                setRegisteredSurrenderIds((prev) => {
                    const merged = new Set(prev);
                    regIds.forEach((id) => merged.add(id));
                    return merged;
                });
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handleRegisterDog = (surrender) => {
        setSelectedSurrender(surrender);
        setIsModalOpen(true);
    };

    const submitDogRegistration = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());

        const endpoint = user?.role === "ADMIN" ? "/dogs" : "/dogs/my-shelter/surrender";

        const dogData = {
            name: data.name,
            breed: data.breed,
            age: data.age,
            health: data.health,
            surrenderId: selectedSurrender.id,
            shelterId: user?.role === "ADMIN" ? Number(data.shelterId) : undefined
        };

        createItem(endpoint, dogData)
            .then(() => {
                setRegisteredSurrenderIds((prev) => {
                    const next = new Set(prev);
                    next.add(Number(selectedSurrender.id));
                    return next;
                });
                alert("Qeni u regjistrua me sukses në strehimore!");
                setIsModalOpen(false);
                fetchData();
            })
            .catch((err) => {
                const status = err.response?.status;
                const backendError =
                    err.response?.data?.error ||
                    err.response?.data?.message ||
                    err.message ||
                    "";

                const alreadyExists =
                    status === 409 ||
                    err.message.includes("409") ||
                    backendError.toLowerCase().includes("ekziston");

                if (alreadyExists) {
                    setRegisteredSurrenderIds((prev) => {
                        const next = new Set(prev);
                        next.add(Number(selectedSurrender.id));
                        return next;
                    });
                    alert("Ky dorëzim është regjistruar tashmë në një strehimore.");
                    setIsModalOpen(false);
                    fetchData();
                } else {
                    alert("Gabim: " + (backendError || err.message));
                }
            });
    };

    const columns = [
        { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
        { key: "name", label: "Emri i Pronarit" },
        { key: "lastName", label: "Mbiemri" },
        { key: "reason", label: "Arsyeja" },
        {
            key: "actions",
            label: "Veprime",
            render: (_, row) => {
                if (registeredSurrenderIds.has(Number(row.id))) {
                    return (
                        <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                            Në strehimore
                        </span>
                    );
                }

                return (
                    <button
                        onClick={() => handleRegisterDog(row)}
                        className="text-[#6B5738] font-medium hover:underline whitespace-nowrap"
                    >
                        Regjistro Qenin →
                    </button>
                );
            }
        },
    ];

    return (
        <PageContainer
            title="Dorëzimet"
            subtitle="Aplikimet e qytetarëve për të dorëzuar qentë."
        >
            <DataTable columns={columns} data={surrenders} loading={loading} error={null} />

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
                        <h2 className="text-xl font-bold mb-4 text-[#6B5738]">Regjistro Qenin nga Dorëzimi</h2>
                        <p className="text-sm text-gray-500 mb-4">Pronari: {selectedSurrender?.name} {selectedSurrender?.lastName}</p>

                        <form onSubmit={submitDogRegistration}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Emri i Qenit</label>
                                    <input name="name" required className="w-full rounded-lg border border-gray-300 px-4 py-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Raca</label>
                                    <input name="breed" required className="w-full rounded-lg border border-gray-300 px-4 py-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Mosha</label>
                                    <input name="age" type="number" required className="w-full rounded-lg border border-gray-300 px-4 py-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Gjendja shëndetësore</label>
                                    <input name="health" required className="w-full rounded-lg border border-gray-300 px-4 py-2" />
                                </div>

                                {user?.role === "ADMIN" && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Zgjidh Strehëtoren</label>
                                        <select name="shelterId" required className="w-full rounded-lg border border-gray-300 px-4 py-2">
                                            <option value="">Zgjidh...</option>
                                            {shelters.map(s => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">
                                    Anulo
                                </button>
                                <button type="submit" className="bg-[#C8AD7F] text-white px-4 py-2 rounded font-medium hover:bg-[#b59b6f]">
                                    Ruaj në Strehimore
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </PageContainer>
    );
}
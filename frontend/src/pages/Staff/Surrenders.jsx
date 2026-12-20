import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import FormModal from "../../components/common/Dialogs/FormModal";
import { getItems, createItem } from "../../services/api";
import { useAuth } from "../../useAuth";

export default function Surrenders() {
    const { user } = useAuth();
    const [surrenders, setSurrenders] = useState([]);
    const [shelters, setShelters] = useState([]);
    const [dogs, setDogs] = useState([]);
    const [medicalRecords, setMedicalRecords] = useState([]);
    const [registeredSurrenderIds, setRegisteredSurrenderIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSurrender, setSelectedSurrender] = useState(null);

    const fetchData = () => {
        setLoading(true);
        Promise.all([
            getItems("/surrender-records").catch(() => []),
            getItems("/shelters").catch(() => []),
            getItems("/dogs").catch(() => []),
            getItems("/medical-records").catch(() => []),
        ])
            .then(([surrendersData, sheltersData, dogsData, medicalData]) => {
                setSurrenders(Array.isArray(surrendersData) ? surrendersData : []);
                setShelters(Array.isArray(sheltersData) ? sheltersData : []);
                setDogs(Array.isArray(dogsData) ? dogsData : []);
                setMedicalRecords(Array.isArray(medicalData) ? medicalData : []);

                const regIds = new Set(
                    (Array.isArray(dogsData) ? dogsData : [])
                        .map(
                            (d) =>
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

    const matchesDog = (item, dog) => {
        const itemDogId = item.dogId ?? item.dogID ?? item.dog?.id;
        if (itemDogId != null) {
            return Number(itemDogId) === Number(dog.id);
        }
        const itemName = (item.dogName || "").trim().toLowerCase();
        const dogName = (dog.name || "").trim().toLowerCase();
        return Boolean(itemName) && itemName === dogName;
    };

    const findDogForSurrender = (surrender) => {
        return dogs.find((d) => {
            const sid =
                d.surrenderRecordId ??
                d.surrenderId ??
                d.surrender_record_id ??
                d.surrender_id;
            if (sid != null) {
                return Number(sid) === Number(surrender.id);
            }
            return false;
        });
    };

    const submitDogRegistration = (data) => {
        const endpoint =
            user?.role === "ADMIN" ? "/dogs" : "/dogs/my-shelter/surrender";

        const dogData = {
            name: (data.name || "").trim() || `Qen i dorëzuar #${selectedSurrender.id}`,
            breed: (data.breed || "").trim() || "E panjohur",
            age: Number(data.age) || 0,
            health:
                (data.health || "").trim() || "Në pritje të verifikimit veterinar",
            surrenderId: selectedSurrender.id,
            shelterId:
                user?.role === "ADMIN" ? Number(data.shelterId) : undefined,
        };

        createItem(endpoint, dogData)
            .then(() => {
                setRegisteredSurrenderIds((prev) => {
                    const next = new Set(prev);
                    next.add(Number(selectedSurrender.id));
                    return next;
                });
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
                    setIsModalOpen(false);
                    fetchData();
                } else {
                    alert("Gabim: " + (backendError || err.message));
                }
            });
    };

    const columns = [
        {
            key: "id",
            label: "#",
            render: (id) => <span className="text-gray-400">#{id}</span>,
        },
        { key: "name", label: "Emri i Pronarit" },
        { key: "lastName", label: "Mbiemri" },
        { key: "reason", label: "Arsyeja" },
        {
            key: "actions",
            label: "Veprime",
            render: (_, row) => {
                if (!registeredSurrenderIds.has(Number(row.id))) {
                    return (
                        <button
                            onClick={() => handleRegisterDog(row)}
                            className="text-[#6B5738] font-medium hover:underline whitespace-nowrap"
                        >
                            Regjistro për verifikim →
                        </button>
                    );
                }

                const dog = findDogForSurrender(row);
                if (dog) {
                    const verified = medicalRecords.some((r) => matchesDog(r, dog));
                    if (verified) {
                        return (
                            <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                                Verifikuar nga veterinari
                            </span>
                        );
                    }
                }

                return (
                    <span className="whitespace-nowrap rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                        Në pritje të verifikimit veterinar
                    </span>
                );
            },
        },
    ];

    const surrenderFields = [
        {
            key: "name",
            label: "Emri i Qenit (i përkohshëm)",
            optional: true,
            required: false,
            placeholder: "P.sh. Luna",
        },
        {
            key: "breed",
            label: "Raca (e përkohshme)",
            optional: true,
            required: false,
            placeholder: "P.sh. E përzier",
        },
        {
            key: "age",
            label: "Mosha (e vlerësuar)",
            type: "number",
            optional: true,
            required: false,
            placeholder: "0",
        },
        {
            key: "health",
            label: "Gjendja shëndetësore (fillestare — konfirmohet nga veterinari)",
            optional: true,
            required: false,
            placeholder: "P.sh. Në pritje të kontrollit",
        },
        ...(user?.role === "ADMIN"
            ? [
                {
                    key: "shelterId",
                    label: "Zgjidh Strehëtoren",
                    options: [
                        { value: "", label: "Zgjidh..." },
                        ...shelters.map((s) => ({ value: s.id, label: s.name })),
                    ],
                },
            ]
            : []),
    ];

    return (
        <PageContainer
            title="Dorëzimet"
            subtitle="Aplikimet e qytetarëve për të dorëzuar qentë."
        >
            <DataTable
                columns={columns}
                data={surrenders}
                loading={loading}
                error={null}
            />

            {isModalOpen && (
                <FormModal
                    title="Regjistro Qenin (Në pritje të verifikimit veterinar)"
                    subtitle={`Pronari: ${selectedSurrender?.name || ""} ${selectedSurrender?.lastName || ""
                        }`}
                    notice="Ky qen nuk konsiderohet i akomoduar plotësisht në strehimore derisa veterineri të konfirmojë gjendjen shëndetësore me Kartelë Mjekësore."
                    submitLabel="Regjistro dhe dërgo për verifikim"
                    fields={surrenderFields}
                    initial={{}}
                    onSave={submitDogRegistration}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </PageContainer>
    );
}
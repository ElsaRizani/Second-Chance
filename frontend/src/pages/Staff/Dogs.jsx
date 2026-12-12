import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getItems, createItem } from "../../services/api";
import { useAuth } from "../../useAuth";

export default function Dogs() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [search, setSearch] = useState("");
  const [dogs, setDogs] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [captures, setCaptures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      getItems("/dogs"),
      getItems("/shelters"),
      getItems("/capture-records").catch(() => [])
    ])
      .then(([dogsData, sheltersData, capturesData]) => {
        setDogs(dogsData);
        setShelters(sheltersData);
        setCaptures(capturesData);
        setLoading(false);
      })
      .catch((err) => {
        setError("Nuk mund të merren të dhënat.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getShelterName = (shelterId) => {
    if (!shelterId) return "Pa strehimore";
    const shelter = shelters.find(s => String(s.id) === String(shelterId));
    return shelter ? shelter.name : "E panjohur";
  };

  const columns = [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "name", label: "Emri", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "breed", label: "Raca" },
    { key: "estimatedAge", label: "Mosha", render: (age) => age ? `${age} vjeç` : "-" },
    { key: "shelterId", label: "Strehimorja", render: (shelterId) => getShelterName(shelterId) },
    { key: "status", label: "Statusi" },
  ];

  const rows = dogs.filter(item =>
    Object.values(item).some(val => String(val).toLowerCase().includes(search.toLowerCase()))
  );

  const handleCreate = (data) => {
    const endpoint = isAdmin ? "/dogs" : "/dogs/my-shelter/capture";

    createItem(endpoint, data)
      .then(() => {
        setIsModalOpen(false);
        fetchData();
      })
      .catch((err) => alert("Gabim: " + err.message));
  };

  return (
    <PageContainer
      title="Qentë"
      subtitle="Menaxho qentë në strehimore."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko sipas emrit ose racës..."
      onAdd={() => setIsModalOpen(true)}
      addButtonText="Shto Qen"
    >
      <DataTable columns={columns} data={rows} loading={loading} error={error} />

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
            <h2 className="text-xl font-bold mb-4 text-[#6B5738]">Shto Qen të Re (Nga Kapja)</h2>

            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const data = Object.fromEntries(formData.entries());
              if (isAdmin) data.shelterId = Number(data.shelterId);
              handleCreate(data);
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Emri i Qenit</label>
                  <input name="name" required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-[#C8AD7F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Raca</label>
                  <input name="breed" required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-[#C8AD7F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mosha</label>
                  <input name="age" type="number" required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-[#C8AD7F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gjendja shëndetësore</label>
                  <input name="health" required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-[#C8AD7F]" />
                </div>

                {isAdmin && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Zgjidh Strehëtoren</label>
                    <select name="shelterId" required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-[#C8AD7F]">
                      <option value="">Zgjidh...</option>
                      {shelters.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zgjidh Kapjen</label>
                  <select name="captureId" required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-[#C8AD7F]">
                    <option value="">Zgjidh...</option>
                    {captures.map(c => (
                      <option key={c.id} value={c.id}>Kapja #{c.id} - {c.strayReport?.location || c.location || 'Pa lokacion'}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">
                  Anulo
                </button>
                <button type="submit" className="bg-[#C8AD7F] text-white px-4 py-2 rounded font-medium hover:bg-[#b59b6f]">
                  Ruaj
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
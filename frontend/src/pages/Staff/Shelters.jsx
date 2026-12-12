import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import UniversalForm from "../../components/common/Dialogs/UniversalForm";
import { getItems, createItem } from "../../services/api";
import { useAuth } from "../../useAuth";
import { getAllTools, getMyShelterTools, takeTool } from "../../services/toolService";
import { getMyShelter } from "../../services/shelterService";
import { getMyShelterDogs } from "../../services/dogService";

const statusStyles = {
  IN_SHELTER: { label: "Në strehimore", className: "bg-[#F3ECDF] text-[#6B5738]" },
  PENDING_ADOPTION: { label: "Në proces adoptimi", className: "bg-blue-100 text-blue-800" },
  ADOPTED: { label: "I adoptuar", className: "bg-green-100 text-green-800" },
  STRAY: { label: "Endacak", className: "bg-gray-100 text-gray-700" },
};

export default function Shelters() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const isManager = user?.role === "SHELTER_MANAGER" || user?.jobTitle === "SHELTER_MANAGER";

  const [search, setSearch] = useState("");
  const [shelters, setShelters] = useState([]);
  const [tools, setTools] = useState([]);
  const [allTools, setAllTools] = useState([]);
  const [myShelter, setMyShelter] = useState(null);
  const [shelterDogs, setShelterDogs] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(isManager ? "DASHBOARD" : "SHELTERS");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [quantities, setQuantities] = useState({});
  const [takingId, setTakingId] = useState(null);
  const [toolMessage, setToolMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (isManager && tab === "SHELTERS") setTab("DASHBOARD");
  }, [isManager]);

  const fetchManagerTools = async () => {
    if (!user) return;
    const [systemTools, mine] = await Promise.all([
      getAllTools(user.id),
      getMyShelterTools(user.id),
    ]);
    setAllTools([...systemTools].sort((a, b) => a.type.localeCompare(b.type)));
    setTools([...mine].sort((a, b) => a.type.localeCompare(b.type)));
  };

  const fetchData = () => {
    setLoading(true);

    if (isManager && user) {
      Promise.all([
        getMyShelter(user.id).then(setMyShelter),
        getMyShelterDogs(user.id).then((data) =>
          setShelterDogs([...data].sort((a, b) => b.id - a.id))
        ),
        fetchManagerTools(),
      ])
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
      return;
    }

    Promise.all([
      getItems("/shelters").then((data) => setShelters(Array.isArray(data) ? data : [])),
      getItems("/users")
        .then((data) => {
          const usersArray = Array.isArray(data) ? data : [];
          const managers = usersArray.filter(
            (u) => u.role === "STAFF" && (u.jobTitle === "SHELTER_MANAGER" || !u.jobTitle)
          );
          setStaffList(managers);
        })
        .catch(() => setStaffList([])),
    ])
      .catch((err) => setError("Nuk mund të merren strehimoret: " + err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleTakeTool = async (tool) => {
    const qty = quantities[tool.id] ?? 1;
    setToolMessage({ type: "", text: "" });
    setTakingId(tool.id);
    try {
      await takeTool(user.id, tool.id, qty);
      await fetchManagerTools();
      setQuantities({ ...quantities, [tool.id]: 1 });
      setToolMessage({ type: "success", text: `U morën ${qty} × ${tool.type} për strehimoren.` });
    } catch (err) {
      setToolMessage({ type: "error", text: err.message });
    } finally {
      setTakingId(null);
    }
  };

  const shelterColumns = [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "name", label: "Strehimorja", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "municipality", label: "Komuna" },
    { key: "capacity", label: "Kapaciteti" },
    { key: "managerName", label: "Menaxheri" },
  ];

  const toolColumns = [
    { key: "type", label: "Mjeti", render: (type) => <span className="font-medium text-gray-900">{type}</span> },
    { key: "quantity", label: "Në stok" },
  ];

  const shelterDogColumns = [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "name", label: "Emri", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "breed", label: "Raca" },
    {
      key: "estimatedAge",
      label: "Mosha",
      render: (age) => (!age || age < 1 ? "< 1 vjeç" : `${age} vjeç`),
    },
    {
      key: "status",
      label: "Statusi",
      render: (status) => {
        const s = statusStyles[status] ?? { label: status, className: "bg-gray-100 text-gray-700" };
        return (
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.className}`}>
            {s.label}
          </span>
        );
      },
    },
    {
      key: "healthCondition",
      label: "Shëndeti",
      render: (val) => val || "—",
    },
  ];

  const handleCreateShelter = (data) => {
    const payload = {
      name: data.name,
      municipality: data.municipality,
      capacity: Number(data.capacity),
      managerId: data.managerId ? Number(data.managerId) : null,
    };

    createItem("/shelters", payload)
      .then(() => {
        setIsModalOpen(false);
        fetchData();
      })
      .catch((err) => {
        alert("Gabim: " + JSON.stringify(err.response?.data || err.message));
      });
  };

  const shelterFields = [
    { key: "name", label: "Emri i Strehëtores" },
    { key: "municipality", label: "Komuna" },
    { key: "capacity", label: "Kapaciteti", type: "number" },
    {
      key: "managerId",
      label: "Zgjidh Menaxherin",
      type: "select",
      required: false,
      options: staffList.map((s) => ({ value: s.id, label: s.fullName })),
    },
  ];

  if (isManager) {
    const managerTabs = [
      { key: "DASHBOARD", label: "Strehimorja Ime" },
      { key: "DOGS", label: "Qentë", count: shelterDogs.length },
      { key: "TOOLS", label: "Mjetet", count: tools.length },
    ];

    const filteredDogs = shelterDogs.filter(
      (d) =>
        d.name?.toLowerCase().includes(search.toLowerCase()) ||
        d.breed?.toLowerCase().includes(search.toLowerCase())
    );

    const filteredMyTools = tools.filter((t) =>
      t.type?.toLowerCase().includes(search.toLowerCase())
    );

    const filteredAllTools = allTools.filter((t) =>
      t.type?.toLowerCase().includes(search.toLowerCase())
    );

    return (
      <PageContainer
        title={myShelter?.name || "Strehimorja Ime"}
        subtitle="Informatat, qentë dhe mjetet e strehimores për të cilën je përgjegjës."
        searchTerm={tab === "DASHBOARD" ? "" : search}
        onSearchChange={tab === "DASHBOARD" ? null : setSearch}
        searchPlaceholder="Kërko..."
        tabs={managerTabs}
        activeTab={tab}
        onTabChange={setTab}
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {tab === "DASHBOARD" && myShelter && (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-2xl font-bold text-[#6B5738]">{myShelter.dogCount}</p>
                <p className="mt-1 text-sm text-gray-500">Qen në strehimore</p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-2xl font-bold text-[#6B5738]">{myShelter.capacity}</p>
                <p className="mt-1 text-sm text-gray-500">Kapaciteti</p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-2xl font-bold text-[#6B5738]">
                  {Math.max(myShelter.capacity - myShelter.dogCount, 0)}
                </p>
                <p className="mt-1 text-sm text-gray-500">Vende të lira</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">{myShelter.name}</h2>
              <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-gray-500">Komuna</dt>
                  <dd className="text-gray-900">{myShelter.municipality}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Menaxheri</dt>
                  <dd className="text-gray-900">{user.fullName}</dd>
                </div>
              </dl>
              <div className="mt-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Mbushja</span>
                  <span className="font-medium text-gray-900">
                    {myShelter.dogCount} / {myShelter.capacity} (
                    {myShelter.capacity > 0
                      ? Math.round((myShelter.dogCount / myShelter.capacity) * 100)
                      : 0}
                    %)
                  </span>
                </div>
                <div className="mt-2 h-3 rounded-full bg-[#F3ECDF]">
                  <div
                    className={`h-3 rounded-full ${myShelter.dogCount / myShelter.capacity >= 0.9 ? "bg-red-400" : "bg-[#C8AD7F]"
                      }`}
                    style={{
                      width: `${Math.min((myShelter.dogCount / myShelter.capacity) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "DOGS" && (
          <div>
            {!loading && shelterDogs.length === 0 ? (
              <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
                <p className="text-gray-400">Strehimorja nuk ka ende qen të regjistruar.</p>
                <Link
                  to="/qente"
                  className="mt-2 inline-block font-medium text-[#6B5738] hover:underline"
                >
                  Regjistro një qen nga Qentë e kapur
                </Link>
              </div>
            ) : (
              <DataTable columns={shelterDogColumns} data={filteredDogs} loading={loading} error={null} />
            )}
          </div>
        )}

        {tab === "TOOLS" && (
          <div className="space-y-8">
            {toolMessage.text && (
              <div
                className={`rounded-lg border px-4 py-3 text-sm ${toolMessage.type === "success"
                  ? "border-green-300 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-700"
                  }`}
              >
                {toolMessage.text}
              </div>
            )}

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Mjetet e strehimores</h2>
              <DataTable columns={toolColumns} data={filteredMyTools} loading={loading} error={null} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Mjetet e disponueshme</h2>
              <p className="text-sm text-gray-500 mb-3">
                Zgjidh sasinë dhe merre mjetin. Ai shtohet menjëherë te mjetet e strehimores.
              </p>
              <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
                {filteredAllTools.length === 0 ? (
                  <p className="p-8 text-center text-gray-400">Nuk ka mjete në sistem.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="bg-[#FAF7F1] text-left text-gray-500">
                      <tr>
                        <th className="px-5 py-3 font-medium">Mjeti</th>
                        <th className="px-5 py-3 font-medium">Në stok</th>
                        <th className="px-5 py-3 font-medium">Sasia</th>
                        <th className="px-5 py-3 font-medium"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3ECDF]">
                      {filteredAllTools.map((tool) => {
                        const inStock = tool.quantity > 0;
                        const qty = quantities[tool.id] ?? 1;
                        return (
                          <tr key={tool.id}>
                            <td className="px-5 py-4 font-medium text-gray-900">{tool.type}</td>
                            <td className="px-5 py-4">
                              {inStock ? (
                                <span className="text-gray-700">{tool.quantity}</span>
                              ) : (
                                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                  Pa stok
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4">
                              {inStock && (
                                <input
                                  type="number"
                                  min="1"
                                  max={tool.quantity}
                                  value={qty}
                                  onChange={(e) => {
                                    const n = Math.max(1, Math.min(Number(e.target.value) || 1, tool.quantity));
                                    setQuantities({ ...quantities, [tool.id]: n });
                                  }}
                                  className="w-20 rounded-lg border border-gray-300 px-3 py-1.5 focus:outline-none focus:ring-2 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
                                />
                              )}
                            </td>
                            <td className="px-5 py-4 text-right">
                              {inStock && (
                                <button
                                  type="button"
                                  onClick={() => handleTakeTool(tool)}
                                  disabled={takingId === tool.id}
                                  className="whitespace-nowrap rounded-lg bg-[#C8AD7F] px-3 py-1.5 text-xs font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition disabled:opacity-60"
                                >
                                  {takingId === tool.id ? "Duke u marrë..." : "Merr këtë mjet"}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    );
  }

  const source = tab === "SHELTERS" ? shelters : tools;
  const columns = tab === "SHELTERS" ? shelterColumns : toolColumns;
  const rows = source.filter((item) =>
    Object.values(item).some((val) => String(val).toLowerCase().includes(search.toLowerCase()))
  );

  const adminTabs = [
    { key: "SHELTERS", label: "Strehimoret", count: shelters.length },
    { key: "TOOLS", label: "Mjetet", count: tools.length },
  ];

  return (
    <PageContainer
      title="Strehimoret"
      subtitle="Menaxho të gjitha strehimoret dhe mjetet."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko..."
      tabs={adminTabs}
      activeTab={tab}
      onTabChange={setTab}
      onAdd={isAdmin && tab === "SHELTERS" ? () => setIsModalOpen(true) : null}
      addButtonText="Shto Strehimore"
    >
      <DataTable columns={columns} data={rows} loading={loading} error={error} />

      {isModalOpen && (
        <UniversalForm
          title="Shto Strehimore të Re"
          fields={shelterFields}
          onSubmit={handleCreateShelter}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </PageContainer>
  );
}
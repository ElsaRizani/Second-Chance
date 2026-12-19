import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import UniversalForm from "../../components/common/Dialogs/UniversalForm";
import { getMyShelter, getAllShelters, createShelter } from "../../services/shelterService";
import { getAllTools, createTool, getMyShelterTools, takeTool, TOOL_TYPES } from "../../services/toolService";
import { useAuth } from "../../useAuth";
import { getItems, updateItem, deleteItem } from "../../services/api";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";

export default function Shelters() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const isManager = user?.jobTitle === "SHELTER_MANAGER" || user?.role === "SHELTER_MANAGER";

  const [search, setSearch] = useState("");
  const [shelters, setShelters] = useState([]);
  const [tools, setTools] = useState([]);
  const [myShelter, setMyShelter] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [centralStock, setCentralStock] = useState([]);
  const [tab, setTab] = useState(isManager ? "TOOLS" : "SHELTERS");
  const [quantities, setQuantities] = useState({});

  const [isShelterModalOpen, setIsShelterModalOpen] = useState(false);
  const [isToolModalOpen, setIsToolModalOpen] = useState(false);

  const [selectedShelter, setSelectedShelter] = useState(null);
  const [shelterFormMode, setShelterFormMode] = useState("CREATE");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const fetchData = () => {
    setLoading(true);

    if (isManager && user) {
      getMyShelter(user.id)
        .then((myShelterData) => setMyShelter(myShelterData))
        .catch((err) => console.error("Gabim te /my-shelter:", err));

      getMyShelterTools(user.id)
        .then((myToolsData) => setTools(myToolsData))
        .catch((err) => console.error("Gabim te /my-shelter/tools:", err));
      getAllTools(user.id)
        .then((allTools) => setCentralStock(allTools))
        .catch((err) => console.error("Gabim te /tools:", err));
    } else if (isAdmin) {
      getAllShelters(user.id)
        .then((allShelters) => setShelters(allShelters))
        .catch((err) => console.error("Gabim te /shelters:", err));

      getAllTools(user.id)
        .then((allTools) => {
          setTools(allTools);
          setCentralStock(allTools);
        })
        .catch((err) => console.error("Gabim te /tools:", err));

      getItems("/users")
        .then((data) => {
          const usersArray = Array.isArray(data) ? data : [];
          const managers = usersArray.filter(u =>
            u.role === "STAFF" && u.jobTitle === "SHELTER_MANAGER"
          );
          setStaffList(managers);
        })
        .catch((err) => console.error("Gabim te /users:", err));
    }

    setTimeout(() => setLoading(false), 500);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const shelterColumns = [
    { key: "id", label: "#" },
    { key: "name", label: "Emri" },
    { key: "municipality", label: "Komuna" },
    { key: "capacity", label: "Kapaciteti" },
    { key: "managerName", label: "Menaxheri" },
  ];

  const toolColumns = [
    { key: "type", label: "Lloji i Mjetit" },
    { key: "quantity", label: "Sasia" },
  ];

  const handleCreateShelter = (data) => {
    const payload = {
      name: data.name,
      municipality: data.municipality,
      capacity: parseInt(data.capacity, 10) || 0,
      managerId: data.managerId ? Number(data.managerId) : null,
    };
    createShelter(user.id, payload)
      .then(() => {
        setIsShelterModalOpen(false);
        fetchData();
      })
      .catch((err) => alert("Gabim: " + err.message));
  };

  const handleEditShelter = () => {
    if (!selectedShelter) {
      alert("Zgjidh një strehimore nga tabela fillimisht.");
      return;
    }

    setShelterFormMode("EDIT");
    setIsShelterModalOpen(true);
  };

  const handleUpdateShelter = async (data) => {
    const payload = {
      name: data.name,
      municipality: data.municipality,
      capacity: parseInt(data.capacity, 10) || 0,
      managerId: data.managerId ? Number(data.managerId) : null,
    };

    try {
      await updateItem("/shelters", selectedShelter.id, payload);
      setIsShelterModalOpen(false);
      setSelectedShelter(null);
      fetchData();
    } catch (err) {
      alert("Gabim gjatë përditësimit: " + err.message);
    }
  };

  const handleDeleteShelter = () => {
    if (!selectedShelter) {
      alert("Zgjidh një strehimore nga tabela fillimisht.");
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteItem("/shelters", selectedShelter.id);
      setSelectedShelter(null);
      setIsConfirmOpen(false);
      fetchData();
    } catch (err) {
      alert("Nuk mund ta fshish strehimoren: " + err.message);
    }
  };

  const handleCreateTool = (data) => {
    createTool(user.id, { type: data.type, quantity: Number(data.quantity) })
      .then(() => {
        setIsToolModalOpen(false);
        fetchData();
      })
      .catch((err) => alert("Gabim: " + err.message));
  };

  const handleTakeTool = (data) => {
    takeTool(user.id, Number(data.toolId), Number(data.quantity))
      .then(() => {
        setIsToolModalOpen(false);
        fetchData();
        const toolName = centralStock.find(t => t.id === Number(data.toolId))?.type || "Mjeti";
        alert(`U morën ${data.quantity} x ${toolName} për strehimoren.`);
        fetchData();
      })
      .catch((err) => alert("Gabim: " + err.message));
  };

  const shelterFields = [
    { key: "name", label: "Emri i Strehëtores", type: "text", required: true, },
    { key: "municipality", label: "Komuna", type: "text", required: true, },
    { key: "capacity", label: "Kapaciteti", type: "number", required: true, },
    {
      key: "managerId",
      label: "Zgjidh Menaxherin",
      type: "select",
      required: false,
      options: staffList.map((s) => ({
        value: s.id,
        label: s.fullName,
      })),
    },
  ];

  const createToolFields = [
    {
      key: "type",
      label: "Lloji i Mjetit",
      type: "select",
      options: TOOL_TYPES.map(t => ({ value: t, label: t })),
    },
    { key: "quantity", label: "Sasia", type: "number" },
  ];

  const takeToolFields = [
    {
      key: "toolId",
      label: "Zgjidh Mjetin nga Stoku Qendror",
      type: "select",
      options: centralStock
        .filter(t => t.quantity > 0)
        .map(t => ({ value: t.id, label: `${t.type} (në stok: ${t.quantity})` })),
    },
    { key: "quantity", label: "Sasia", type: "number" },
  ];
  return (
    <PageContainer
      title="Strehimoret & Mjetet"
      subtitle={
        isManager ? (
          myShelter ? (
            <span>
              Menaxhon strehimoren:{" "}
              <strong className="text-[#6B5738]">{myShelter.name}</strong>
              {" "}(Komuna: {myShelter.municipality})
            </span>
          ) : (
            <span className="text-red-500 font-medium">
              Nuk ju është caktuar asnjë strehimore. Kontaktoni Adminin.
            </span>
          )
        ) : (
          "Menaxho të gjitha strehimoret dhe stokun qendror."
        )
      }
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko..."
      tabs={
        isManager
          ? [{ key: "TOOLS", label: "Mjetet", count: tools.length }]
          : [
              { key: "SHELTERS", label: "Strehimoret", count: shelters.length },
              { key: "TOOLS", label: "Mjetet", count: tools.length },
            ]
      }
      activeTab={tab}
      onTabChange={(value) => {
        setTab(value);
        setSelectedShelter(null);
      }}
      onAdd={
        tab === "SHELTERS" && isAdmin
          ? () => {
              setShelterFormMode("CREATE");
              setSelectedShelter(null);
              setIsShelterModalOpen(true);
            }
          : tab === "TOOLS"
            ? () => {
                setIsToolModalOpen(true);
              }
            : null
      }
      onEdit={
        tab === "SHELTERS" && isAdmin
          ? handleEditShelter
          : null
      }
      onDelete={
        tab === "SHELTERS" && isAdmin
          ? handleDeleteShelter
          : null
      }
      addButtonText={
        tab === "SHELTERS"
          ? "Shto Strehimore"
          : isAdmin
            ? "Shto Mjet në Stok"
            : "Merr Mjet"
      }
      updateButtonText="Edito Strehimore"
      deleteButtonText="Fshij Strehimore"
    >
      {tab === "TOOLS" && isManager ? (
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-bold mb-2 text-[#6B5738]">Mjetet e strehëtores</h3>
            <DataTable
              columns={tab === "SHELTERS" ? shelterColumns : toolColumns}
              data={tab === "SHELTERS" ? shelters : tools}
              loading={loading}
              error={error}
              onRowClick={tab === "SHELTERS" ? setSelectedShelter : undefined}
              selectedId={tab === "SHELTERS" ? selectedShelter?.id : undefined}
            />
          </div>

          <div>
            <h3 className="text-lg font-bold mb-1 text-[#6B5738]">Mjetet e disponueshme</h3>
            <p className="text-sm text-gray-500 mb-4">Zgjidh sasinë dhe merr mjetin. Ai shtohet menjëherë te mjetet e strehimores.</p>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="p-4 font-semibold text-gray-600">Mjeti</th>
                    <th className="p-4 font-semibold text-gray-600">Në stok</th>
                    <th className="p-4 font-semibold text-gray-600">Sasia</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {centralStock.filter(t => t.quantity > 0).map(tool => (
                    <tr key={tool.id} className="border-b border-gray-100 last:border-0">
                      <td className="p-4 font-medium">{tool.type}</td>
                      <td className="p-4 text-gray-500">{tool.quantity}</td>
                      <td className="p-4">
                        <input
                          type="number"
                          min="1"
                          max={tool.quantity}
                          value={quantities[tool.id] || ""}
                          onChange={(e) => setQuantities({ ...quantities, [tool.id]: e.target.value })}
                          className="w-20 rounded-lg border border-gray-300 px-3 py-1 focus:outline-none focus:border-[#C8AD7F]"
                        />
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => {
                            const qty = Number(quantities[tool.id]);
                            if (!qty || qty < 1) return alert("Shkruaj një sasi të saktë.");
                            if (qty > tool.quantity) return alert("Nuk ka aq shumë në stok.");

                            handleTakeTool({ toolId: tool.id, quantity: qty });

                            setQuantities({ ...quantities, [tool.id]: "" });
                          }}
                          className="bg-[#C8AD7F] text-white px-4 py-2 rounded font-medium hover:bg-[#b59b6f]"
                        >
                          Merr këtë mjet
                        </button>
                      </td>
                    </tr>
                  ))}
                  {centralStock.filter(t => t.quantity > 0).length === 0 && (
                    <tr><td colSpan="4" className="p-4 text-center text-gray-500">Nuk ka mjete në dispozicion.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <DataTable
          columns={tab === "SHELTERS" ? shelterColumns : toolColumns}
          data={tab === "SHELTERS" ? shelters : tools}
          loading={loading}
          error={error}
        />
      )}
      {isShelterModalOpen && (
        <UniversalForm
          title={
            shelterFormMode === "CREATE"
              ? "Shto Strehimore të Re"
              : "Edito Strehimoren"
          }
          fields={shelterFields}
          initialValues={
            shelterFormMode === "EDIT"
              ? selectedShelter
              : {}
          }
          onSubmit={
            shelterFormMode === "CREATE"
              ? handleCreateShelter
              : handleUpdateShelter
          }
          onClose={() => {
            setIsShelterModalOpen(false);
            setSelectedShelter(null);
          }}
        />
      )}

      {isToolModalOpen && (
        <UniversalForm
          title={isAdmin ? "Shto Mjet të Ri" : "Merr Mjet nga Stoku Qendror"}
          fields={isAdmin ? createToolFields : takeToolFields}
          onSubmit={isAdmin ? handleCreateTool : handleTakeTool}
          onClose={() => setIsToolModalOpen(false)}
        />
      )}

      <ConfirmDialog
        open={isConfirmOpen}
        title="Fshij strehimoren?"
        message={`A je i sigurt që dëshiron ta fshish strehimoren ${selectedShelter?.name}?`}
        confirmLabel="Po, fshije"
        cancelLabel="Anulo"
        danger={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </PageContainer>
  );
}
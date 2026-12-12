import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import FormModal from "../../components/common/Dialogs/FormModal";
import { getItems, createItem } from "../../services/api";

export default function Shelters() {
  const [tab, setTab] = useState("SHELTERS");
  const [search, setSearch] = useState("");
  const [shelters, setShelters] = useState([]);
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([getItems("/shelters"), getItems("/tools")])
      .then(([shelterData, toolData]) => {
        setShelters(shelterData);
        setTools(toolData);
        setLoading(false);
      })
      .catch((err) => { console.error(err); setLoading(false); });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const isShelters = tab === "SHELTERS";
  const source = isShelters ? shelters : tools;

  const columns = isShelters
    ? [
      { key: "name", label: "Strehimorja", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
      { key: "municipality", label: "Komuna" },
      { key: "managerName", label: "Menaxheri" },
      { key: "capacity", label: "Kapaciteti" },
    ]
    : [
      { key: "type", label: "Mjeti", render: (type) => <span className="font-medium text-gray-900">{type}</span> },
      { key: "stock", label: "Në stok" },
    ];

  const rows = source.filter(item =>
    Object.values(item).some(val => String(val).toLowerCase().includes(search.toLowerCase()))
  );

  const tabs = [
    { key: "SHELTERS", label: "Strehimoret", count: shelters.length },
    { key: "TOOLS", label: "Mjetet", count: tools.length },
  ];

  const shelterFields = [
    { key: "name", label: "Emri i Strehëtores" },
    { key: "municipality", label: "Komuna" },
    { key: "capacity", label: "Kapaciteti", type: "number" },
  ];

  const toolFields = [
    { key: "type", label: "Lloji i Mjetit" },
    { key: "stock", label: "Sasia në stok", type: "number" },
  ];

  const handleCreate = (data) => {
    const endpoint = isShelters ? "/shelters" : "/tools";
    createItem(endpoint, data)
      .then(() => { setIsModalOpen(false); fetchData(); })
      .catch((err) => alert("Gabim: " + err.message));
  };

  return (
    <PageContainer
      title="Strehimoret"
      subtitle="Strehimoret dhe mjetet e sistemit."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko..."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
      onAdd={() => setIsModalOpen(true)}
      addButtonText={isShelters ? "Shto Strehimore" : "Shto Mjet"}
    >
      <DataTable columns={columns} data={rows} loading={loading} error={null} />

      {isModalOpen && (
        <FormModal
          title={isShelters ? "Shto Strehimore të Re" : "Shto Mjet të Re"}
          fields={isShelters ? shelterFields : toolFields}
          initial={isShelters ? { name: "", municipality: "", capacity: "" } : { type: "", stock: "" }}
          onSave={handleCreate}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </PageContainer>
  );
}
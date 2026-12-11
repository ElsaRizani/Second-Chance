import { useState } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";

const mockShelters = [
  { id: 1, name: "Strehimorja Prishtinë", municipality: "Prishtinë", manager: "Arben Krasniqi", capacity: 30, dogCount: 27 },
  { id: 2, name: "Strehimorja Prizren", municipality: "Prizren", manager: "Vlora Hoxha", capacity: 20, dogCount: 8 },
];

const mockTools = [
  { id: 1, type: "Kafaz", stock: 5, inShelters: 10 },
  { id: 2, type: "Qafore", stock: 20, inShelters: 30 },
];

export default function Shelters() {
  const [tab, setTab] = useState("SHELTERS");
  const [search, setSearch] = useState("");

  const isShelters = tab === "SHELTERS";

  const source = isShelters ? mockShelters : mockTools;

  const columns = isShelters
    ? [
      { key: "name", label: "Strehimorja", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
      { key: "municipality", label: "Komuna" },
      { key: "manager", label: "Menaxheri" },
      { key: "dogCount", label: "Qen", render: (count, row) => `${count} / ${row.capacity}` },
    ]
    : [
      { key: "type", label: "Mjeti", render: (type) => <span className="font-medium text-gray-900">{type}</span> },
      { key: "stock", label: "Në stok" },
      { key: "inShelters", label: "Në strehimore" },
    ];

  const rows = source.filter(item =>
    Object.values(item).some(val => String(val).toLowerCase().includes(search.toLowerCase()))
  );

  const tabs = [
    { key: "SHELTERS", label: "Strehimoret", count: mockShelters.length },
    { key: "TOOLS", label: "Mjetet", count: mockTools.length },
  ];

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
    >
      <DataTable columns={columns} data={rows} loading={false} error={null} />
    </PageContainer>
  );
}
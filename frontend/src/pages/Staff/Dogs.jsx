import { useState } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";

const mockDogs = [
  { id: 3, name: "Bobi", breed: "Përzier", age: 2, shelter: "Prishtinë", status: "IN_SHELTER" },
  { id: 2, name: "Luna", breed: "Labrador", age: 4, shelter: "Prizren", status: "PENDING_ADOPTION" },
];

export default function Dogs() {
  const [search, setSearch] = useState("");

  const columns = [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "name", label: "Emri", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "breed", label: "Raca" },
    { key: "age", label: "Mosha", render: (age) => `${age} vjeç` },
    { key: "shelter", label: "Strehimorja" },
    { key: "status", label: "Statusi" },
  ];

  const rows = mockDogs.filter(item =>
    Object.values(item).some(val => String(val).toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <PageContainer
      title="Qentë"
      subtitle="Menaxho qentë në strehimore."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko sipas emrit ose racës..."
    >
      <DataTable columns={columns} data={rows} loading={false} error={null} />
    </PageContainer>
  );
}
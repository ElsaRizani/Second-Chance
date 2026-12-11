import { useState } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";

const mockReports = [
  { id: 3, location: "Qendra, Prishtinë", reporter: "Drita Gashi", date: "08.12.2026", status: "OPEN" },
  { id: 2, location: "Parku, Prizren", reporter: "Blerim Rexhepi", date: "05.12.2026", status: "CAPTURED" },
];

export default function Reports() {
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");

  const columns = [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "location", label: "Vendndodhja", render: (loc) => <span className="font-medium text-gray-900">{loc}</span> },
    { key: "reporter", label: "Raportuesi" },
    { key: "date", label: "Data" },
    { key: "status", label: "Statusi" },
  ];

  const filteredRows = mockReports.filter((r) => {
    const matchesTab = tab === "ALL" || r.status === tab;
    const matchesSearch = Object.values(r).some(val =>
      String(val).toLowerCase().includes(search.toLowerCase())
    );
    return matchesTab && matchesSearch;
  });

  const tabs = [
    { key: "ALL", label: "Të gjitha", count: mockReports.length },
    { key: "OPEN", label: "Të hapura", count: mockReports.filter(r => r.status === "OPEN").length },
    { key: "CAPTURED", label: "Të kapura", count: mockReports.filter(r => r.status === "CAPTURED").length },
  ];

  return (
    <PageContainer
      title="Raportimet"
      subtitle="Raportimet e qenve endacakë."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko sipas vendit ose raportuesit..."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      <DataTable columns={columns} data={filteredRows} loading={false} error={null} />
    </PageContainer>
  );
}
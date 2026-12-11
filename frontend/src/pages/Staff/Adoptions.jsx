import { useState } from "react";
import PageContainer from "../../components/layout/PageContainer";
import { AdminTable } from "./UI";
import { filterData } from "./Utils";

const applicationColumns = [
  { key: "id", label: "#", render: (a) => <span className="text-gray-400">#{a.id}</span> },
  { key: "applicant", label: "Aplikuesi", render: (a) => <span className="font-medium text-gray-900">{a.applicant}</span> },
  { key: "dog", label: "Qeni" },
  { key: "date", label: "Data" },
  { key: "status", label: "Statusi" },
];

const contractColumns = [
  { key: "id", label: "#", render: (c) => <span className="text-gray-400">#{c.id}</span> },
  { key: "applicant", label: "Adoptuesi", render: (c) => <span className="font-medium text-gray-900">{c.applicant}</span> },
  { key: "dog", label: "Qeni" },
  { key: "date", label: "Data" },
  { key: "status", label: "Statusi" },
];

const mockApplications = [
  { id: 2, applicant: "Blerim Rexhepi", dog: "Luna", date: "06.12.2026", status: "DOREZUAR" },
  { id: 1, applicant: "Drita Gashi", dog: "Bobi", date: "25.11.2026", status: "PRANUAR" },
];

const mockContracts = [
  { id: 1, applicant: "Drita Gashi", dog: "Bobi", date: "27.11.2026", status: "FINALIZED" },
];

export default function Adoptions() {
  const [tab, setTab] = useState("APPLICATIONS");
  const [search, setSearch] = useState("");

  const isApplications = tab === "APPLICATIONS";
  const source = isApplications ? mockApplications : mockContracts;

  const rows = filterData(source, search, "ALL", "", "");

  const tabs = [
    { key: "APPLICATIONS", label: "Aplikimet", count: mockApplications.length },
    { key: "CONTRACTS", label: "Kontratat", count: mockContracts.length },
  ];

  return (
    <PageContainer
      title="Adoptimet"
      subtitle="Menaxho aplikimet për adoptim dhe kontratat."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko sipas personit ose qenit..."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      <AdminTable
        key={tab + search}
        columns={isApplications ? applicationColumns : contractColumns}
        rows={rows}
        empty="Nuk u gjet asnjë rezultat."
      />
    </PageContainer>
  );
}
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader, Tabs, SearchInput, StatusBadge, AdminTable } from "./AdminUI";
import { matches } from "./adminUtils";
import { reports } from "./adminData";

const statusStyles = {
  OPEN: { label: "E hapur", className: "bg-yellow-100 text-yellow-800" },
  IN_PROGRESS: { label: "Ekipi u dërgua", className: "bg-blue-100 text-blue-800" },
  CAPTURED: { label: "Qeni u kap", className: "bg-green-100 text-green-800" },
  CLOSED: { label: "E mbyllur", className: "bg-gray-100 text-gray-700" },
};

const columns = [
  { key: "id", label: "#", render: (r) => <span className="text-gray-400">#{r.id}</span> },
  { key: "location", label: "Vendndodhja", render: (r) => <span className="font-medium text-gray-900">{r.location}</span> },
  { key: "reporter", label: "Raportuesi" },
  { key: "date", label: "Data" },
  { key: "status", label: "Statusi", render: (r) => <StatusBadge status={r.status} styles={statusStyles} /> },
];

const tabs = [
  { key: "ALL", label: "Të gjitha", count: reports.length },
  ...Object.entries(statusStyles).map(([key, s]) => ({
    key,
    label: s.label,
    count: reports.filter((r) => r.status === key).length,
  })),
];

export default function AdminReports() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(statusStyles[params.get("tab")] ? params.get("tab") : "ALL");
  const [search, setSearch] = useState("");
  const rows = reports.filter(
    (r) => (tab === "ALL" || r.status === tab) && matches(search, r.location, r.reporter)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PageHeader title="Raportimet" subtitle="Raportimet e qenve endacakë nga të gjitha komunat.">
        <SearchInput value={search} onChange={setSearch} placeholder="Kërko sipas vendit ose raportuesit..." />
      </PageHeader>
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <AdminTable key={tab + search} columns={columns} rows={rows} empty="Nuk u gjet asnjë raportim." />
    </div>
  );
}

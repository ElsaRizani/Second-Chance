import { useState } from "react";
import { PageHeader, Tabs, SearchInput, StatusBadge, AdminTable } from "./AdminUI";
import { matches, euro } from "./adminUtils";
import { applications, contracts } from "./adminData";

const applicationStyles = {
  DOREZUAR: { label: "Dorëzuar", className: "bg-yellow-100 text-yellow-800" },
  PRANUAR: { label: "Pranuar", className: "bg-green-100 text-green-800" },
  REFUZUAR: { label: "Refuzuar", className: "bg-red-100 text-red-700" },
};

const contractStyles = {
  DRAFT: { label: "Në përgatitje", className: "bg-yellow-100 text-yellow-800" },
  FINALIZED: { label: "Finalizuar", className: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Anuluar", className: "bg-gray-100 text-gray-700" },
};

const applicationColumns = [
  { key: "id", label: "#", render: (a) => <span className="text-gray-400">#{a.id}</span> },
  { key: "applicant", label: "Aplikuesi", render: (a) => <span className="font-medium text-gray-900">{a.applicant}</span> },
  { key: "dog", label: "Qeni" },
  { key: "date", label: "Data" },
  { key: "status", label: "Statusi", render: (a) => <StatusBadge status={a.status} styles={applicationStyles} /> },
];

const contractColumns = [
  { key: "id", label: "#", render: (c) => <span className="text-gray-400">#{c.id}</span> },
  { key: "applicant", label: "Adoptuesi", render: (c) => <span className="font-medium text-gray-900">{c.applicant}</span> },
  { key: "dog", label: "Qeni" },
  { key: "date", label: "Data" },
  { key: "fee", label: "Tarifa", render: (c) => euro(c.fee) },
  {
    key: "feePaid",
    label: "Paguar",
    render: (c) => (c.feePaid ? <span className="font-medium text-green-700">Po</span> : <span className="text-gray-500">Jo</span>),
  },
  { key: "status", label: "Statusi", render: (c) => <StatusBadge status={c.status} styles={contractStyles} /> },
];

const tabs = [
  { key: "APPLICATIONS", label: "Aplikacionet", count: applications.length },
  { key: "CONTRACTS", label: "Kontratat", count: contracts.length },
];

export default function AdminAdoptions() {
  const [tab, setTab] = useState("APPLICATIONS");
  const [search, setSearch] = useState("");

  const isApplications = tab === "APPLICATIONS";
  const source = isApplications ? applications : contracts;
  const rows = source.filter((r) => matches(search, r.applicant, r.dog));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PageHeader title="Adoptimet" subtitle="Aplikacionet për adoptim dhe kontratat.">
        <SearchInput value={search} onChange={setSearch} placeholder="Kërko sipas personit ose qenit..." />
      </PageHeader>
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <AdminTable
        key={tab + search}
        columns={isApplications ? applicationColumns : contractColumns}
        rows={rows}
        empty="Nuk u gjet asnjë rezultat."
      />
    </div>
  );
}

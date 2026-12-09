import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader, Tabs, SearchInput, StatusBadge, AdminTable } from "./AdminUI";
import { matches } from "./adminUtils";
import { dogs, capturedDogs, surrenderedDogs } from "./adminData";

const statusStyles = {
  IN_SHELTER: { label: "Në strehimore", className: "bg-[#F3ECDF] text-[#6B5738]" },
  PENDING_ADOPTION: { label: "Në proces adoptimi", className: "bg-blue-100 text-blue-800" },
  ADOPTED: { label: "I adoptuar", className: "bg-green-100 text-green-800" },
  STRAY: { label: "Endacak", className: "bg-gray-100 text-gray-700" },
};

const registeredColumn = {
  key: "registered",
  label: "Regjistruar",
  render: (r) =>
    r.registered ? (
      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">Po</span>
    ) : (
      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">Në pritje</span>
    ),
};

const views = {
  DOGS: {
    label: "Qentë",
    rows: dogs,
    search: (d) => [d.name, d.breed, d.shelter],
    columns: [
      { key: "name", label: "Emri", render: (d) => <span className="font-medium text-gray-900">{d.name}</span> },
      { key: "breed", label: "Raca" },
      { key: "age", label: "Mosha", render: (d) => (d.age < 1 ? "< 1 vjeç" : `${d.age} vjeç`) },
      { key: "shelter", label: "Strehimorja" },
      {
        key: "health",
        label: "Shëndeti",
        render: (d) =>
          d.health === "CRITICAL" ? (
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Kritik</span>
          ) : (
            d.health
          ),
      },
      { key: "status", label: "Statusi", render: (d) => <StatusBadge status={d.status} styles={statusStyles} /> },
    ],
  },
  CAPTURED: {
    label: "Qentë e kapur",
    rows: capturedDogs,
    search: (c) => [c.location, c.capturedBy, c.shelter],
    columns: [
      { key: "id", label: "#", render: (c) => <span className="text-gray-400">#{c.id}</span> },
      { key: "location", label: "Vendi i kapjes", render: (c) => <span className="font-medium text-gray-900">{c.location}</span> },
      { key: "date", label: "Data" },
      { key: "capturedBy", label: "Kapur nga" },
      { key: "shelter", label: "Strehimorja" },
      registeredColumn,
    ],
  },
  SURRENDERED: {
    label: "Qentë e dorëzuar",
    rows: surrenderedDogs,
    search: (s) => [s.surrenderedBy, s.reason, s.shelter],
    columns: [
      { key: "id", label: "#", render: (s) => <span className="text-gray-400">#{s.id}</span> },
      { key: "surrenderedBy", label: "Dorëzuar nga", render: (s) => <span className="font-medium text-gray-900">{s.surrenderedBy}</span> },
      { key: "reason", label: "Arsyeja" },
      { key: "date", label: "Data" },
      { key: "shelter", label: "Strehimorja" },
      registeredColumn,
    ],
  },
};

const tabs = Object.entries(views).map(([key, v]) => ({ key, label: v.label, count: v.rows.length }));

export default function AdminDogs() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(views[params.get("tab")] ? params.get("tab") : "DOGS");
  const [search, setSearch] = useState("");

  const view = views[tab];
  const rows = view.rows.filter((r) => matches(search, ...view.search(r)));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PageHeader title="Qentë" subtitle="Qentë në strehimore, qentë e kapur dhe qentë e dorëzuar.">
        <SearchInput value={search} onChange={setSearch} placeholder="Kërko..." />
      </PageHeader>
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <AdminTable key={tab + search} columns={view.columns} rows={rows} empty="Nuk u gjet asnjë qen." />
    </div>
  );
}

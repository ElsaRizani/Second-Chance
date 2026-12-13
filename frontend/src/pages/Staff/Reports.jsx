import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getAllReports } from "../../services/strayReportService";
import { useAuth } from "../../useAuth";
import { createCaptureRecord } from "../../services/captureService";

function formatDate(date) {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

export default function Reports() {
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    getAllReports()
      .then((data) => setReports(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    {
      key: "id",
      label: "#",
      render: (id) => <span className="text-gray-400">#{id}</span>
    },
    {
      key: "location",
      label: "Vendndodhja",
      render: (loc) => <span className="font-medium text-gray-900">{loc}</span>
    },
    {
      key: "description",
      label: "Përshkrimi"
    },
    {
      key: "color",
      label: "Ngjyra"
    },
    {
      key: "captureDate",
      label: "Data",
      render: (date) => formatDate(date)
    },
    {
      key: "status",
      label: "Statusi",
      render: (status) => {
        const currentStatus = status || "OPEN";
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${currentStatus === "OPEN" ? "bg-yellow-100 text-yellow-800" :
              currentStatus === "CAPTURED" ? "bg-green-100 text-green-800" : "bg-gray-100"
            }`}>
            {currentStatus}
          </span>
        );
      }
    },
    {
      key: "actions",
      label: "Veprime",
      render: (_, row) => {
        if (row.status === "CAPTURED") {
          return <span className="text-green-600 text-xs font-semibold">E kapur</span>;
        }

        return (
          <button
            onClick={async () => {
              try {
                await createCaptureRecord(user.id, row.id, new Date().toISOString().split('T')[0]);
                alert("Ekipi u dërgua! Raportimi kaloi te 'Qentë e Kapur'.");
                window.location.reload();
              } catch (err) {
                alert("Gabim: " + err.message);
              }
            }}
            className="bg-[#C8AD7F] text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#b59b6f] transition whitespace-nowrap"
          >
            Dërgo ekipin
          </button>
        );
      }
    }
  ];

  const filteredRows = reports.filter((r) => {
    const reportStatus = r.status || "OPEN";
    const matchesTab = tab === "ALL" || reportStatus === tab;

    const matchesSearch = Object.values(r).some(val =>
      String(val).toLowerCase().includes(search.toLowerCase())
    );
    return matchesTab && matchesSearch;
  });

  const tabs = [
    { key: "ALL", label: "Të gjitha", count: reports.length },
    { key: "OPEN", label: "Të hapura", count: reports.filter(r => (r.status || "OPEN") === "OPEN").length },
    { key: "CAPTURED", label: "Të kapura", count: reports.filter(r => r.status === "CAPTURED").length },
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
      <DataTable columns={columns} data={filteredRows} loading={loading} error={error} />
    </PageContainer>
  );
}
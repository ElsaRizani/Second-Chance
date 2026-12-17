import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getItems } from "../../services/api";
import { useAuth } from "../../useAuth";

export default function Adoptions() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [search, setSearch] = useState("");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    setLoading(true);
    getItems("/adoptions/applications")
      .then((data) => {
        setApplications(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Nuk mund të merren aplikimet.");
        setLoading(false);
      });
  }, [user, authLoading]);

  const columns = [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "dogName", label: "Qeni", render: (name) => <span className="font-medium text-gray-900">{name || "-"}</span> },
    { key: "shelterName", label: "Strehimorja", render: (name) => name || "-" },
    { key: "citizenName", label: "Aplikuesi" },
    { key: "applicationDate", label: "Data" },
    {
      key: "status",
      label: "Statusi",
      render: (status) => {
        const label =
          status === "DOREZUAR" ? "Në pritje" :
            status === "PRANUAR" ? "Pranuar" :
              status === "REFUZUAR" ? "Refuzuar" : status;
        const badgeClass =
          status === "DOREZUAR" ? "bg-yellow-100 text-yellow-800" :
            status === "PRANUAR" ? "bg-green-100 text-green-800" :
              "bg-red-100 text-red-800";
        return (
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass}`}>
            {label}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "Veprime",
      render: (_, row) => (
        <button
          type="button"
          onClick={() => navigate(`/adoptimet/${row.id}`)}
          className="text-[#6B5738] hover:text-[#4A3C27] font-medium text-xs hover:underline cursor-pointer"
        >
          Shiko
        </button>
      ),
    },
  ];

  const rows = applications.filter((item) =>
    Object.values(item).some((val) =>
      String(val ?? "").toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <PageContainer
      title="Adoptimet"
      subtitle="Menaxho aplikimet."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko sipas qenit, aplikuesit ose statusit..."
    >
      <DataTable columns={columns} data={rows} loading={loading} error={error} />
    </PageContainer>
  );
}
import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getItems } from "../../services/api";
import { useAuth } from "../../useAuth";

export default function AuditLogs() {
  const { user, loading: authLoading } = useAuth();

  const [search, setSearch] = useState("");
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

    useEffect(() => {
        if (authLoading) return;

        setLoading(true);
        setError("");

        getItems("/audit-logs").then((data) => {
            setAuditLogs(Array.isArray(data) ? data : []);
            setLoading(false);
          }).catch((err) => {
            console.error("Audit logs error:", err);
            setError("Nuk mund të merren audit log-et.");
            setLoading(false);
          });
    }, [user, authLoading]);

  const columns = [
    {
      key: "id",
      label: "#",
      render: (id) => (
        <span className="text-gray-400">#{id}</span>
      ),
    },
    {
      key: "userName",
      label: "Përdoruesi",
      render: (userName) => (
        <span className="font-medium text-gray-900">
          {userName || "System"}
        </span>
      ),
    },
    {
      key: "action",
      label: "Veprimi",
      render: (action) => (
        <span className="font-medium text-gray-900">
          {action || "-"}
        </span>
      ),
    },
    {
      key: "entityType",
      label: "Lloji i entitetit",
      render: (type) => type || "-",
    },
    {
      key: "entityId",
      label: "ID e entitetit",
      render: (id) => id || "-",
    },
    {
      key: "ipAddress",
      label: "IP Adresa",
      render: (ip) => ip || "-",
    },
    {
      key: "timestamp",
      label: "Data dhe ora",
      render: (timestamp) => {
        if (!timestamp) return "-";

        const date = new Date(timestamp);

        return isNaN(date.getTime())
          ? timestamp
          : date.toLocaleString("sq-AL", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });
      },
    },
  ];

  const rows = auditLogs.filter((item) =>
    Object.values(item).some((val) => {
      if (val && typeof val === "object") {
        return Object.values(val).some((nested) =>
          String(nested ?? "")
            .toLowerCase()
            .includes(search.toLowerCase())
        );
      }

      return String(val ?? "")
        .toLowerCase()
        .includes(search.toLowerCase());
    })
  );

  return (
    <PageContainer
      title="Audit Logs"
      subtitle="Historiku i aktiviteteve në sistem."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko sipas përdoruesit, veprimit ose entitetit..."
    >
      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        error={error}
      />
    </PageContainer>
  );
}
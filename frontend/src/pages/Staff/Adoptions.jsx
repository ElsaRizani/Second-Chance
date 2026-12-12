import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import api from "../../services/api";

export default function Adoptions() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    api.get("/adoptions/applications")
      .then((res) => { setApplications(res.data); setLoading(false); })
      .catch((err) => { console.error(err); setLoading(false); });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (id) => {
    if (!window.confirm("Aprovo këtë aplikim?")) return;
    try {
      await api.post("/adoptions/approve", { applicationId: id, feePaid: true });
      alert("Aplikimi u aprovua!");
      fetchData();
    } catch (err) {
      alert("Gabim: " + err.message);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Refuzo këtë aplikim?")) return;
    try {
      await api.post(`/adoptions/${id}/reject`);
      alert("Aplikimi u refuzua.");
      fetchData();
    } catch (err) {
      alert("Gabim: " + err.message);
    }
  };

  const columns = [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "applicationDate", label: "Data" },
    { key: "status", label: "Statusi" },
    {
      key: "actions",
      label: "Veprime",
      render: (_, row) => (
        <div className="flex gap-3">
          <button onClick={() => handleApprove(row.id)} className="text-green-600 font-medium hover:underline">Aprovo</button>
          <button onClick={() => handleReject(row.id)} className="text-red-600 font-medium hover:underline">Refuzo</button>
        </div>
      )
    },
  ];

  return (
    <PageContainer title="Adoptimet" subtitle="Menaxho aplikimet.">
      <DataTable columns={columns} data={applications} loading={loading} error={null} />
    </PageContainer>
  );
}
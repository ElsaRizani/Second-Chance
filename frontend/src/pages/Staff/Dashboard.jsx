import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import { getItems } from "../../services/api";
import { useAuth } from "../../useAuth";

export default function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState([
    { label: "Qen në strehimore", value: 0 },
    { label: "Qytetarë", value: 0 },
    { label: "Raportime të hapura", value: 0 },
    { label: "Aplikime në pritje", value: 0 },
  ]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      setLoading(true);
      setError("");

      try {
        const isManager = user.jobTitle === "SHELTER_MANAGER" || user.role === "SHELTER_MANAGER";

        const [dogs, reports, applications] = await Promise.all([
          getItems(isManager ? "/dogs/my-shelter" : "/dogs"),
          getItems("/stray-reports"),
          getItems("/adoptions/applications"),
        ]);

        let citizens = [];

        if (user.role === "ADMIN") {
          const users = await getItems("/users");
          citizens = users.filter((u) => u.role === "CITIZEN");
        }

        const openReports = reports.filter((r) => r.status === "OPEN");
        const pendingApplications = applications.filter((a) => a.status === "PENDING");

        setStats([
          { label: "Qen në strehimore", value: dogs.length, },
          { label: "Qytetarë", value: citizens.length, },
          { label: "Raportime të hapura", value: openReports.length, },
          { label: "Aplikime në pritje", value: pendingApplications.length, },
        ]);
      } catch (err) {
        console.error("Gabim gjatë marrjes së statistikave:", err);
        setError("Nuk mund të merren statistikat nga serveri.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  return (
    <PageContainer title="Dashboard" subtitle="Pasqyra e përgjithshme e sistemit.">
      {error && (<p className="mb-4 text-red-500">{error}</p>)}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center">
            <p className="text-sm text-gray-500 font-medium mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-[#6B5738]">{loading ? "..." : stat.value}</p>
          </div>
        ))}
      </div>
    </PageContainer>
  );
}
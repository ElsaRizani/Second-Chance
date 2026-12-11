import PageContainer from "../../components/layout/PageContainer";

export default function Dashboard() {
  const stats = [
    { label: "Qen në strehimore", value: 27 },
    { label: "Qytetarë", value: 15 },
    { label: "Raportime të hapura", value: 3 },
    { label: "Aplikime në pritje", value: 2 },
  ];

  return (
    <PageContainer
      title="Dashboard"
      subtitle="Pasqyra e përgjithshme e sistemit."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 font-medium mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-[#6B5738]">{stat.value}</p>
          </div>
        ))}
      </div>
    </PageContainer>
  );
}
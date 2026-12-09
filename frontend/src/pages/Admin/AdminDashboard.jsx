import { PageHeader, StatCards } from "./AdminUI";
import { shelters, users, citizens, reports, tools, dogs, donations, applications } from "./adminData";

export default function AdminDashboard() {
  const capacity = shelters.reduce((sum, s) => sum + s.capacity, 0);
  const dogCount = shelters.reduce((sum, s) => sum + s.dogCount, 0);
  const percent = capacity > 0 ? Math.round((dogCount / capacity) * 100) : 0;

  const shelterLink = "/admin/strehimoret";

  const capacityStats = [
    { label: "Qen në strehimore", value: dogCount, to: shelterLink },
    { label: "Mbushja", value: `${percent}%`, to: shelterLink },
    { label: "Qytetarë", value: citizens.length, to: "/admin/perdoruesit?tab=CITIZENS" },
  ];

  const toolAndReportStats = [
    { label: "Mjete në stok", value: tools.reduce((sum, t) => sum + t.stock, 0), to: `${shelterLink}?tab=TOOLS` },
    { label: "Mjete pa stok", value: tools.filter((t) => t.stock === 0).length, to: `${shelterLink}?tab=TOOLS` },
    { label: "Raportime gjithsej", value: reports.length, to: "/admin/raportimet" },
    { label: "Raportime të hapura", value: reports.filter((r) => r.status === "OPEN").length, to: "/admin/raportimet?tab=OPEN" },
  ];

  const otherStats = [
    { label: "Përdorues", value: users.length, to: "/admin/perdoruesit" },
    { label: "Qen", value: dogs.length, to: "/admin/qente" },
    { label: "Aplikime në pritje", value: applications.filter((a) => a.status === "DOREZUAR").length, to: "/admin/adoptimet" },
    { label: "Donacione të kryera", value: donations.filter((d) => d.status === "COMPLETED").length, to: "/admin/donacionet" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PageHeader title="Paneli" subtitle="Pasqyra e përgjithshme e të gjitha strehimoreve." />

      <StatCards stats={capacityStats} />
      <StatCards stats={toolAndReportStats} />
      <StatCards stats={otherStats} />
    </div>
  );
}

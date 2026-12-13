import { useCallback, useEffect, useState } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import {
  getAllDonations,
  getAllInKindDonations,
  getAllPayments,
  getAllSponsorships,
  markInKindReceived,
} from "../../services/donationService";
import { euro, formatDate } from "../Citizen/donations/donationUtils";
import { SmallButton, StatusBadge } from "../Citizen/donations/DonationUI";

const id = { key: "id", label: "#", render: (v) => <span className="text-gray-400">#{v}</span> };
const name = (key, label) => ({ key, label, render: (v) => <span className="font-medium text-gray-900">{v}</span> });
const money = (key, label = "Shuma") => ({ key, label, render: (v) => <span className="font-semibold text-green-700">{euro(v)}</span> });
const date = (key, label = "Data") => ({ key, label, render: (v) => formatDate(v) });
const status = { key: "status", label: "Statusi", render: (v) => <StatusBadge status={v} /> };

const tabs = [
  { key: "DONATIONS", label: "Donacionet", load: getAllDonations },
  { key: "SPONSORSHIPS", label: "Sponsorizimet", load: getAllSponsorships },
  { key: "INKIND", label: "Në natyrë", load: getAllInKindDonations },
  { key: "PAYMENTS", label: "Pagesat", load: getAllPayments },
];

export default function Finance() {
  const [tab, setTab] = useState("DONATIONS");
  const [search, setSearch] = useState("");
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(
    () =>
      Promise.all(tabs.map((t) => t.load()))
        .then((lists) => {
          setData(Object.fromEntries(tabs.map((t, i) => [t.key, lists[i]])));
          setError(null);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const receive = async (rowId) => {
    setBusyId(rowId);
    try {
      await markInKindReceived(rowId);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const columns = {
    DONATIONS: [id, name("donorName", "Donatori"), money("amount"), date("donationDate"), status],
    SPONSORSHIPS: [id, name("sponsorName", "Sponsori"), { key: "dogName", label: "Qeni" }, money("monthlyAmount", "Në muaj"), date("startDate", "Nga"), status],
    INKIND: [
      id,
      name("donorName", "Donatori"),
      { key: "dogName", label: "Qeni" },
      { key: "itemName", label: "Artikulli", render: (v, row) => `${row.quantity} ${row.unit} ${v}` },
      date("donatedDate"),
      status,
      {
        key: "actions",
        label: "Veprime",
        render: (_, row) =>
          row.status === "PENDING" ? (
            <SmallButton disabled={busyId === row.id} onClick={() => receive(row.id)}>Shëno si të pranuar</SmallButton>
          ) : "—",
      },
    ],
    PAYMENTS: [
      id,
      { key: "type", label: "Lloji", render: (v, row) => `${v === "SPONSORSHIP" ? "Sponsorizim" : "Donacion"} #${row.referenceId}` },
      name("payerName", "Paguesi"),
      money("amount"),
      date("paymentDate"),
      status,
    ],
  }[tab];

  // permbledhja: veq pagesat e kryera numrohen si para te mbledhura
  const paid = (data.PAYMENTS || []).filter((p) => p.status === "SUCCESSFUL");
  const now = new Date();
  const thisMonth = paid.filter((p) => {
    const d = new Date(p.paymentDate);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const sum = (list) => list.reduce((total, p) => total + Number(p.amount || 0), 0);
  const summary = [
    { label: "Mbledhur gjithsej", value: euro(sum(paid)) },
    { label: "Mbledhur këtë muaj", value: euro(sum(thisMonth)) },
    { label: "Sponsorizime aktive", value: (data.SPONSORSHIPS || []).filter((s) => s.status === "ACTIVE").length },
    { label: "Në natyrë për t'u pranuar", value: (data.INKIND || []).filter((d) => d.status === "PENDING").length },
  ];

  const source = data[tab] || [];
  const rows = source.filter((item) =>
    Object.values(item).some((val) => String(val ?? "").toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <PageContainer
      title="Financat"
      subtitle="Donacionet, sponsorizimet, donacionet në natyrë dhe pagesat përmes Stripe."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko..."
      tabs={tabs.map((t) => ({ key: t.key, label: t.label, count: (data[t.key] || []).length }))}
      activeTab={tab}
      onTabChange={setTab}
    >
      {!loading && !error && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {summary.map((card) => (
            <div key={card.label} className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="mt-1 text-2xl font-bold text-[#6B5738]">{card.value}</p>
            </div>
          ))}
        </div>
      )}
      <DataTable columns={columns} data={rows} loading={loading} error={error} />
    </PageContainer>
  );
}

import { useState } from "react";
import { PageHeader, Tabs, StatCards, StatusBadge, AdminTable } from "./AdminUI";
import { euro } from "./adminUtils";
import { donations, payments } from "./adminData";

const donationStyles = {
  PENDING: { label: "Në pritje", className: "bg-yellow-100 text-yellow-800" },
  COMPLETED: { label: "E kryer", className: "bg-green-100 text-green-800" },
  FAILED: { label: "Dështoi", className: "bg-red-100 text-red-700" },
  CANCELLED: { label: "Anuluar", className: "bg-gray-100 text-gray-700" },
};

const paymentStyles = {
  PENDING: { label: "Në pritje", className: "bg-yellow-100 text-yellow-800" },
  SUCCESSFUL: { label: "E suksesshme", className: "bg-green-100 text-green-800" },
  FAILED: { label: "Dështoi", className: "bg-red-100 text-red-700" },
};

const donationColumns = [
  { key: "id", label: "#", render: (d) => <span className="text-gray-400">#{d.id}</span> },
  { key: "donor", label: "Donatori", render: (d) => <span className="font-medium text-gray-900">{d.donor}</span> },
  { key: "amount", label: "Shuma", render: (d) => <span className="font-semibold text-green-700">{euro(d.amount)}</span> },
  { key: "date", label: "Data" },
  { key: "status", label: "Statusi", render: (d) => <StatusBadge status={d.status} styles={donationStyles} /> },
];

const paymentColumns = [
  { key: "id", label: "#", render: (p) => <span className="text-gray-400">#{p.id}</span> },
  { key: "donationId", label: "Donacioni", render: (p) => `#${p.donationId}` },
  { key: "transactionId", label: "Transaksioni", render: (p) => <span className="font-mono text-xs">{p.transactionId}</span> },
  { key: "method", label: "Metoda", render: () => "Stripe" },
  { key: "amount", label: "Shuma", render: (p) => euro(p.amount) },
  { key: "date", label: "Data" },
  { key: "status", label: "Statusi", render: (p) => <StatusBadge status={p.status} styles={paymentStyles} /> },
];

const tabs = [
  { key: "DONATIONS", label: "Donacionet", count: donations.length },
  { key: "PAYMENTS", label: "Pagesat", count: payments.length },
];

export default function AdminFinance() {
  const [tab, setTab] = useState("DONATIONS");

  const completed = donations.filter((d) => d.status === "COMPLETED");
  const total = completed.reduce((sum, d) => sum + d.amount, 0);
  const successful = payments.filter((p) => p.status === "SUCCESSFUL").length;

  const stats =
    tab === "DONATIONS"
      ? [
          { label: "Gjithsej të mbledhura", value: euro(total) },
          { label: "Donacione të kryera", value: completed.length },
          { label: "Mesatarja", value: euro(completed.length ? total / completed.length : 0) },
        ]
      : [
          { label: "Pagesa gjithsej", value: payments.length },
          { label: "Të suksesshme", value: successful },
          { label: "Të dështuara", value: payments.filter((p) => p.status === "FAILED").length },
        ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PageHeader title="Donacionet" subtitle="Donacionet e qytetarëve dhe pagesat përmes Stripe." />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <StatCards stats={stats} />
      {tab === "DONATIONS" ? (
        <AdminTable key="donations" columns={donationColumns} rows={donations} />
      ) : (
        <AdminTable key="payments" columns={paymentColumns} rows={payments} />
      )}
    </div>
  );
}

import { useState } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getDonationColumns, getPaymentColumns } from "../../components/common/Tables/TableColumns";

const mockDonations = [
  { id: 3, donor: "Drita Gashi", amount: 20, date: "08.12.2026", status: "COMPLETED" },
  { id: 2, donor: "Blerim Rexhepi", amount: 10, date: "05.12.2026", status: "FAILED" },
];

const mockPayments = [
  { id: 3, donationId: 3, transactionId: "cs_test_003", amount: 20, date: "08.12.2026", status: "SUCCESSFUL" },
];

export default function Finance() {
  const [tab, setTab] = useState("DONATIONS");
  const [search, setSearch] = useState("");

  const isDonations = tab === "DONATIONS";
  const source = isDonations ? mockDonations : mockPayments;
  const columns = isDonations ? getDonationColumns() : getPaymentColumns();

  const tabs = [
    { key: "DONATIONS", label: "Donacionet", count: mockDonations.length },
    { key: "PAYMENTS", label: "Pagesat", count: mockPayments.length },
  ];

  const rows = source.filter(item =>
    Object.values(item).some(val => String(val).toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <PageContainer
      title="Financat"
      subtitle="Donacionet dhe pagesat përmes Stripe."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko..."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      <DataTable columns={columns} data={rows} loading={false} error={null} />
    </PageContainer>
  );
}
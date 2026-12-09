import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader, Tabs, SearchInput, StatusBadge, AdminTable, AddButton, ActionButtons, FormModal } from "./AdminUI";
import { matches, useCrudList } from "./adminUtils";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";
import { users, citizens, staff, shelters } from "./adminData";

const roleStyles = {
  ADMIN: { label: "Admin", className: "bg-[#6B5738] text-white" },
  STAFF: { label: "Staf", className: "bg-blue-100 text-blue-800" },
  CITIZEN: { label: "Qytetar", className: "bg-[#F3ECDF] text-[#6B5738]" },
};

const jobStyles = {
  SHELTER_MANAGER: { label: "Menaxher strehimoreje", className: "bg-[#F3ECDF] text-[#6B5738]" },
  VETERINARIAN: { label: "Veteriner", className: "bg-green-100 text-green-800" },
  ADMIN: { label: "Admin", className: "bg-[#6B5738] text-white" },
};

const toOptions = (styles) => Object.entries(styles).map(([value, s]) => ({ value, label: s.label }));

const fieldsByTab = {
  ALL: [
    { key: "fullName", label: "Emri" },
    { key: "email", label: "Email", type: "email" },
    { key: "role", label: "Roli", options: toOptions(roleStyles) },
  ],
  CITIZENS: [
    { key: "fullName", label: "Emri" },
    { key: "email", label: "Email", type: "email" },
    { key: "phone", label: "Telefoni" },
    { key: "city", label: "Qyteti" },
  ],
  STAFF: [
    { key: "fullName", label: "Emri" },
    { key: "email", label: "Email", type: "email" },
    { key: "jobTitle", label: "Pozita", options: toOptions(jobStyles).filter((o) => o.value !== "ADMIN") },
    { key: "shelter", label: "Strehimorja", options: shelters.map((s) => ({ value: s.name, label: s.name })) },
  ],
};

const searchByTab = {
  ALL: (u) => [u.fullName, u.email],
  CITIZENS: (c) => [c.fullName, c.email, c.city],
  STAFF: (s) => [s.fullName, s.email, s.shelter],
};

export default function AdminUsers() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(fieldsByTab[params.get("tab")] ? params.get("tab") : "ALL");
  const [search, setSearch] = useState("");

  const lists = {
    ALL: useCrudList(users),
    CITIZENS: useCrudList(citizens),
    STAFF: useCrudList(staff),
  };
  const list = lists[tab];

  const actions = {
    key: "actions",
    label: "",
    render: (r) => <ActionButtons onEdit={() => list.openEdit(r)} onDelete={() => list.remove(r)} />,
  };

  const columnsByTab = {
    ALL: [
      { key: "fullName", label: "Emri", render: (u) => <span className="font-medium text-gray-900">{u.fullName}</span> },
      { key: "email", label: "Email" },
      { key: "role", label: "Roli", render: (u) => <StatusBadge status={u.role} styles={roleStyles} /> },
      { key: "createdAt", label: "Regjistruar më" },
      actions,
    ],
    CITIZENS: [
      { key: "fullName", label: "Emri", render: (c) => <span className="font-medium text-gray-900">{c.fullName}</span> },
      { key: "email", label: "Email" },
      { key: "phone", label: "Telefoni" },
      { key: "city", label: "Qyteti" },
      { key: "reports", label: "Raportime" },
      { key: "donations", label: "Donacione" },
      actions,
    ],
    STAFF: [
      { key: "fullName", label: "Emri", render: (s) => <span className="font-medium text-gray-900">{s.fullName}</span> },
      { key: "email", label: "Email" },
      { key: "jobTitle", label: "Pozita", render: (s) => <StatusBadge status={s.jobTitle} styles={jobStyles} /> },
      { key: "shelter", label: "Strehimorja" },
      actions,
    ],
  };

  const tabs = [
    { key: "ALL", label: "Të gjithë", count: lists.ALL.rows.length },
    { key: "CITIZENS", label: "Qytetarët", count: lists.CITIZENS.rows.length },
    { key: "STAFF", label: "Stafi", count: lists.STAFF.rows.length },
  ];

  const rows = list.rows.filter((r) => matches(search, ...searchByTab[tab](r)));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PageHeader title="Përdoruesit" subtitle="Të gjithë përdoruesit, qytetarët dhe stafi.">
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Kërko sipas emrit ose email-it..." />
          {tab === "STAFF" && <AddButton onClick={list.openAdd}>Shto staf</AddButton>}
        </div>
      </PageHeader>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <AdminTable key={tab + search} columns={columnsByTab[tab]} rows={rows} empty="Nuk u gjet asnjë përdorues." />

      {list.form && (
        <FormModal
          title={list.form.row ? "Edito përdoruesin" : "Shto staf"}
          fields={fieldsByTab[tab]}
          initial={list.form.row}
          onSave={list.save}
          onClose={list.close}
        />
      )}

      <ConfirmDialog
        open={!!list.toDelete}
        danger
        title={`A je i sigurt që do ta fshish ${list.toDelete?.fullName}?`}
        message="Ky veprim nuk mund të kthehet."
        confirmLabel="Po, fshije"
        onConfirm={list.confirmRemove}
        onCancel={list.cancelRemove}
      />
    </div>
  );
}

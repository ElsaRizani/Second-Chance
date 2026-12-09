import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader, Tabs, StatCards, AdminTable, AddButton, ActionButtons, FormModal } from "./AdminUI";
import { useCrudList } from "./adminUtils";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";
import { shelters, tools } from "./adminData";

const shelterFields = [
  { key: "name", label: "Emri" },
  { key: "municipality", label: "Komuna" },
  { key: "manager", label: "Menaxheri" },
  { key: "capacity", label: "Kapaciteti", type: "number" },
  { key: "dogCount", label: "Qen aktualisht", type: "number" },
];

const toolFields = [
  { key: "type", label: "Mjeti" },
  { key: "stock", label: "Në stok", type: "number" },
  { key: "inShelters", label: "Në strehimore", type: "number" },
];

function validateShelter(v) {
  if (v.capacity < 1) return "Kapaciteti duhet të jetë së paku 1.";
  if (v.dogCount > v.capacity) return "Numri i qenve nuk mund ta kalojë kapacitetin.";
  return null;
}

export default function AdminShelters() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") === "TOOLS" ? "TOOLS" : "SHELTERS");
  const shelterList = useCrudList(shelters);
  const toolList = useCrudList(tools);

  const isShelters = tab === "SHELTERS";
  const list = isShelters ? shelterList : toolList;

  const shelterColumns = [
    { key: "name", label: "Strehimorja", render: (s) => <span className="font-medium text-gray-900">{s.name}</span> },
    { key: "municipality", label: "Komuna" },
    { key: "manager", label: "Menaxheri" },
    { key: "dogCount", label: "Qen", render: (s) => `${s.dogCount} / ${s.capacity}` },
    {
      key: "free",
      label: "Vende të lira",
      render: (s) => {
        const free = Math.max(s.capacity - s.dogCount, 0);
        return <span className={free <= 3 ? "font-semibold text-red-600" : ""}>{free}</span>;
      },
    },
    {
      key: "actions",
      label: "",
      render: (s) => <ActionButtons onEdit={() => shelterList.openEdit(s)} onDelete={() => shelterList.remove(s)} />,
    },
  ];

  const toolColumns = [
    { key: "type", label: "Mjeti", render: (t) => <span className="font-medium text-gray-900">{t.type}</span> },
    {
      key: "stock",
      label: "Në stok",
      render: (t) =>
        t.stock > 0 ? (
          <span className={t.stock < 5 ? "font-semibold text-yellow-700" : ""}>{t.stock}</span>
        ) : (
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Pa stok</span>
        ),
    },
    { key: "inShelters", label: "Në strehimore" },
    {
      key: "actions",
      label: "",
      render: (t) => <ActionButtons onEdit={() => toolList.openEdit(t)} onDelete={() => toolList.remove(t)} />,
    },
  ];

  const tabs = [
    { key: "SHELTERS", label: "Strehimoret", count: shelterList.rows.length },
    { key: "TOOLS", label: "Mjetet", count: toolList.rows.length },
  ];

  const stats = isShelters
    ? [
        { label: "Strehimore", value: shelterList.rows.length },
        { label: "Kapaciteti total", value: shelterList.rows.reduce((s, x) => s + x.capacity, 0) },
        { label: "Plot mbi 90%", value: shelterList.rows.filter((s) => s.dogCount / s.capacity >= 0.9).length },
      ]
    : [
        { label: "Lloje mjetesh", value: toolList.rows.length },
        { label: "Gjithsej në stok", value: toolList.rows.reduce((s, t) => s + t.stock, 0) },
        { label: "Pa stok", value: toolList.rows.filter((t) => t.stock === 0).length },
      ];

  const noun = isShelters ? "strehimore" : "mjet";

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PageHeader title="Strehimoret" subtitle="Strehimoret dhe mjetet e sistemit.">
        <AddButton onClick={list.openAdd}>Shto {noun}</AddButton>
      </PageHeader>
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <StatCards stats={stats} />
      <AdminTable key={tab} columns={isShelters ? shelterColumns : toolColumns} rows={list.rows} />

      {list.form && (
        <FormModal
          title={`${list.form.row ? "Edito" : "Shto"} ${noun}`}
          fields={isShelters ? shelterFields : toolFields}
          initial={list.form.row}
          validate={isShelters ? validateShelter : undefined}
          onSave={list.save}
          onClose={list.close}
        />
      )}

      <ConfirmDialog
        open={!!list.toDelete}
        danger
        title={`A je i sigurt që do ta fshish ${isShelters ? list.toDelete?.name : list.toDelete?.type}?`}
        message="Ky veprim nuk mund të kthehet."
        confirmLabel="Po, fshije"
        onConfirm={list.confirmRemove}
        onCancel={list.cancelRemove}
      />
    </div>
  );
}

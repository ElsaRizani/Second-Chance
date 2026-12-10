import { useState } from "react";

export function matches(term, ...values) {
  const t = term.trim().toLowerCase();
  return !t || values.some((v) => String(v ?? "").toLowerCase().includes(t));
}

export const euro = (n) => `${n.toFixed(2)} €`;

// shto/edito/fshij ne liste statike, pas refresh kthehet si ma heret
export function useCrudList(initial) {
  const [rows, setRows] = useState(initial);
  const [form, setForm] = useState(null);

  function save(values) {
    setRows((prev) =>
      form.row
        ? prev.map((r) => (r.id === form.row.id ? { ...r, ...values } : r))
        : [{ ...values, id: Math.max(0, ...prev.map((r) => r.id)) + 1 }, ...prev]
    );
    setForm(null);
  }

  const [toDelete, setToDelete] = useState(null);

  function confirmRemove() {
    setRows((prev) => prev.filter((r) => r.id !== toDelete.id));
    setToDelete(null);
  }

  return {
    rows,
    form,
    openAdd: () => setForm({ row: null }),
    openEdit: (row) => setForm({ row }),
    close: () => setForm(null),
    save,
    toDelete,
    remove: (row) => setToDelete(row),
    confirmRemove,
    cancelRemove: () => setToDelete(null),
  };
}

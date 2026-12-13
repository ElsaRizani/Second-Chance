import { useCallback, useEffect, useState } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";
import {
  createAnnouncement,
  deleteAnnouncement,
  getAllAnnouncements,
  setAnnouncementActive,
  updateAnnouncement,
} from "../../services/announcementService";
import { formatDate, inputClass } from "../Citizen/donations/donationUtils";
import { ErrorBox, SmallButton } from "../Citizen/donations/DonationUI";

// njejt si ne backend
const MAX_TITLE = 150;
const MAX_CONTENT = 2000;

const tabs = [
  { key: "ALL", label: "Të gjitha", filter: () => true },
  { key: "ACTIVE", label: "Aktive", filter: (a) => a.active },
  { key: "INACTIVE", label: "Joaktive", filter: (a) => !a.active },
];

// forma per krijim dhe ndryshim (initial = null kur krijohet i ri)
function AnnouncementForm({ initial, onSave, onClose }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [content, setContent] = useState(initial?.content || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Shkruaj titullin dhe përmbajtjen.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ title: title.trim(), content: content.trim() });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-form-title"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="announcement-form-title" className="text-lg font-semibold text-[#6B5738]">
          {initial ? "Ndrysho njoftimin" : "Njoftim i ri"}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Njoftimet aktive u shfaqen qytetarëve në popup kur kyçen.
        </p>

        <label className="mt-5 block text-sm font-medium text-gray-700">
          Titulli
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError("");
            }}
            maxLength={MAX_TITLE}
            autoFocus
            placeholder="p.sh. Gëzuar festat!"
            className={inputClass}
          />
        </label>
        <p className="mt-1 text-right text-xs text-gray-400">{title.length}/{MAX_TITLE}</p>

        <label className="mt-2 block text-sm font-medium text-gray-700">
          Përmbajtja
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setError("");
            }}
            maxLength={MAX_CONTENT}
            rows={6}
            placeholder="Shkruaj mesazhin për qytetarët..."
            className={`${inputClass} resize-y`}
          />
        </label>
        <p className="mt-1 text-right text-xs text-gray-400">{content.length}/{MAX_CONTENT}</p>

        <ErrorBox message={error} />

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Anulo
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#C8AD7F] px-4 py-2.5 text-sm font-semibold text-[#4A3C27] transition hover:bg-[#D2BA8F] disabled:opacity-50"
          >
            {saving ? "Duke ruajtur..." : initial ? "Ruaj ndryshimet" : "Publiko"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Announcements() {
  const [list, setList] = useState([]);
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  // form = { initial } kur hapet forma; null kur eshte e mbyllur
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(
    () =>
      getAllAnnouncements()
        .then((data) => {
          setList(data);
          setError(null);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const run = async (rowId, action) => {
    setBusyId(rowId);
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // gabimi i ruajtjes shfaqet brenda formes, prandaj ketu s'e kapim
  const save = async (values) => {
    if (form.initial) await updateAnnouncement(form.initial.id, values);
    else await createAnnouncement(values);
    setForm(null);
    await load();
  };

  const remove = () => {
    const row = toDelete;
    setToDelete(null);
    run(row.id, () => deleteAnnouncement(row.id));
  };

  const closeForm = useCallback(() => setForm(null), []);

  const columns = [
    { key: "id", label: "#", render: (v) => <span className="text-gray-400">#{v}</span> },
    { key: "title", label: "Titulli", render: (v) => <span className="font-medium text-gray-900">{v}</span> },
    {
      key: "content",
      label: "Përmbajtja",
      render: (v) => (
        <span className="block max-w-xs truncate" title={v}>
          {v}
        </span>
      ),
    },
    { key: "publishedDate", label: "Publikuar", render: (v) => formatDate(v) },
    {
      key: "active",
      label: "Statusi",
      render: (v) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${v ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
          {v ? "Aktiv" : "Joaktiv"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Veprime",
      render: (_, row) => (
        <div className="flex gap-2">
          <SmallButton disabled={busyId === row.id} onClick={() => setForm({ initial: row })}>
            Ndrysho
          </SmallButton>
          <SmallButton disabled={busyId === row.id} onClick={() => run(row.id, () => setAnnouncementActive(row.id, !row.active))}>
            {row.active ? "Çaktivizo" : "Aktivizo"}
          </SmallButton>
          <SmallButton danger disabled={busyId === row.id} onClick={() => setToDelete(row)}>
            Fshij
          </SmallButton>
        </div>
      ),
    },
  ];

  const activeFilter = tabs.find((t) => t.key === tab).filter;
  const rows = list
    .filter(activeFilter)
    .filter((a) => `${a.title} ${a.content}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <PageContainer
      title="Njoftimet publike"
      subtitle="Njoftimet që u shfaqen qytetarëve (festat, fushatat, ndryshimet e orarit...)."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko njoftim..."
      tabs={tabs.map((t) => ({ key: t.key, label: t.label, count: list.filter(t.filter).length }))}
      activeTab={tab}
      onTabChange={setTab}
      onAdd={() => setForm({ initial: null })}
      addButtonText="+ Njoftim i ri"
    >
      <DataTable columns={columns} data={rows} loading={loading} error={error} />

      {form && <AnnouncementForm initial={form.initial} onSave={save} onClose={closeForm} />}

      <ConfirmDialog
        open={!!toDelete}
        title="Fshij njoftimin"
        message={`A je i sigurt që do ta fshish "${toDelete?.title}"? Ky veprim nuk kthehet.`}
        confirmLabel="Po, fshije"
        cancelLabel="Jo"
        danger
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </PageContainer>
  );
}

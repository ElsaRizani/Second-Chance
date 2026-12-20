import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import UniversalForm from "../../components/common/Dialogs/UniversalForm";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";
import { getItems, createItem, updateItem, deleteItem } from "../../services/api";
import { useAuth } from "../../useAuth";

export default function Veterinary() {
  const [clinics, setClinics] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const canModify = user?.role === "ADMIN" || (user?.role === "STAFF" && user?.jobTitle === "VETERINARIAN");
  const [selectedItem, setSelectedItem] = useState(null);
  const [formMode, setFormMode] = useState("CREATE");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingSurrenders, setPendingSurrenders] = useState([]);

  const endpoints = {
    CLINICS: "/clinics",
    APPOINTMENTS: "/appointments",
    MEDICAL_RECORDS: "/medical-records",
    VACCINATIONS: "/vaccinations",
  };

  const formFields = {
    CLINICS: [
      { key: "staffID", label: "Menaxheri i klinikës" },
      { key: "name", label: "Emri i klinikës" },
      { key: "capacity", label: "Kapaciteti", type: "number", min: 0 },
      { key: "address", label: "Adresa" },
      { key: "contact", label: "Kontakti" },
    ],

    APPOINTMENTS: [
      {
        key: "surrenderID",
        label: "Regjistri i dorëzimit",
        type: "select",
        options: pendingSurrenders.map(record => ({
          value: String(record.id),
          label: `${record.name} ${record.lastName} (ID: ${record.id})`
        }))
      },
      { key: "staffID", label: "ID e veterinerit", type: "number", min: 0 },
      { key: "clinicID", label: "ID e klinikës", type: "number", min: 0 },
      { key: "dateTime", label: "Data dhe ora", type: "datetime-local" },
      { key: "reason", label: "Arsyeja" }
    ],

    MEDICAL_RECORDS: [
      { key: "dogID", label: "ID e qenit", type: "number", min: 0 },
      { key: "appointmentID", label: "ID e terminit", type: "number", min: 0 },
      { key: "vetID", label: "ID e veterinerit", type: "number", min: 0 },
      { key: "diagnosis", label: "Diagnoza" },
    ],

    VACCINATIONS: [
      { key: "dogID", label: "ID e qenit", type: "number", min: 0 },
      { key: "vaccineName", label: "Emri i vaksinës" },
      { key: "dose", label: "Doza", type: "number", min: 0 },
      { key: "lastDoseDate", label: "Data e dozës së fundit", type: "datetime-local" },
      { key: "nextDoseDate", label: "Data e dozës së ardhshme", type: "datetime-local", required: false },
    ],
  };

  const fetchVeterinaryData = async () => {
    setLoading(true);
    setError("");
    try {
      const [ clinicsData, appointmentsData, recordsData, vaccinationsData, pendingData ] = await Promise.all([
        getItems("/clinics"),
        getItems("/appointments"),
        getItems("/medical-records"),
        getItems("/vaccinations"),
        getItems("/surrender-records/pending-veterinary")
      ]);
      setClinics(clinicsData);
      setAppointments(appointmentsData);
      setMedicalRecords(recordsData);
      setVaccinations(vaccinationsData);
      setPendingSurrenders(pendingData);
    } catch (err) {
      console.error("Error fetching veterinary data:", err);
      setError(err.message || "Gabim gjatë marrjes së të dhënave.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedItem(null);
    setFormMode("CREATE");
    setIsModalOpen(true);
  };

  const handleEdit = () => {
    if (!selectedItem) {
      alert("Zgjidh një rekord nga tabela fillimisht.");
      return;
    }

    setFormMode("EDIT");
    setIsModalOpen(true);
  };

  const handleDelete = () => {
    if (!selectedItem) {
      alert("Zgjidh një rekord nga tabela fillimisht.");
      return;
    }

    setIsConfirmOpen(true);
  };
  
  const handleSubmit = async (formData) => {
    try {
      let endpoint = endpoints[tab];
      if (tab === "CLINICS" && formMode === "CREATE") {
        endpoint += "/register";
        formData.staffID = Number(formData.staffID);
        await createItem(endpoint, formData);
      }else if (tab === "APPOINTMENTS" && formMode === "CREATE") {
        formData.surrenderID = Number(formData.surrenderID);
        formData.staffID = Number(formData.staffID);
        formData.clinicID = Number(formData.clinicID);
        await createItem("/appointments/schedule", formData);
      }else if (tab === "MEDICAL_RECORDS" && formMode === "CREATE") {
        endpoint += "/create";
        await createItem(endpoint, formData);
      }else if (tab === "VACCINATIONS" && formMode === "CREATE") {
        endpoint += "/register";
        await createItem(endpoint, formData);
      }else {
        await updateItem(endpoint, selectedItem.id, formData);
      }
      setIsModalOpen(false);
      setSelectedItem(null);
      fetchVeterinaryData();
    } catch (err) {
      console.error("Veterinary operation failed:", err);
      alert("Gabim: " + (err.response?.data?.message || err.response?.data?.error || err.message));
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteItem(endpoints[tab], selectedItem.id);

      setIsConfirmOpen(false);
      setSelectedItem(null);
      fetchVeterinaryData();
    } catch (err) {
      alert("Gabim gjatë fshirjes: " + err.message);
    }
  };

  useEffect(() => {
    fetchVeterinaryData();
  }, []);

  const [tab, setTab] = useState("CLINICS");
  const [search, setSearch] = useState("");

  const sources = {
    CLINICS: clinics,
    APPOINTMENTS: appointments,
    MEDICAL_RECORDS: medicalRecords,
    VACCINATIONS: vaccinations,
  };

  const isClinics = tab === "CLINICS";
  const isAppointments = tab === "APPOINTMENTS";
  const isMedicalRecords = tab === "MEDICAL_RECORDS";
  const isVaccinations = tab === "VACCINATIONS";

  const source = sources[tab] || [];

  const columns = isClinics
    ? [
        { key: "name", label: "Klinika", render: (name) => (<span className="font-medium text-gray-900">{name}</span>), },
        { key: "capacity", label: "Kapaciteti" },
        { key: "numberOfDogs", label: "Numri i qenve" },
        { key: "address", label: "Adresa" },
        { key: "contact", label: "Kontakti" },
      ]
    : isAppointments
      ? [
          { key: "id", label: "ID" },
          { key: "dogName", label: "Qeni", render: (dog) => (<span className="font-medium text-gray-900">{dog}</span>), },
          { key: "veterinarianName", label: "Veterinari" },
          { key: "clinicName", label: "Klinika" },
          { key: "dateTime", label: "Data dhe Ora", render: (value) => (value ? value.replace("T", " ") : "-"), },
          { key: "reason", label: "Arsyeja" },
          { key: "status", label: "Status", render: (value) => (<span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">{value}</span>), },
        ]
      : isMedicalRecords
        ? [
            { key: "id", label: "ID" },
            { key: "dogName", label: "Qeni" },
            { key: "veterinarianName", label: "Veterineri" },
            { key: "diagnosis", label: "Diagnoza" },
          ]
        : [
            { key: "id", label: "ID" },
            { key: "dogName", label: "Qeni" },
            { key: "vaccineName", label: "Vaksina" },
            { key: "dose", label: "Dosa" },
            { key: "lastDoseDate", label: "Last Dose", render: (value) => (value ? value.replace("T", " ") : "-"), },
            { key: "nextDoseDate", label: "Next Dose", render: (value) => (value ? value.replace("T", " ") : "-"), },
          ];

  const rows = source.filter((item) =>
    Object.values(item).some((val) =>
      String(val).toLowerCase().includes(search.toLowerCase()),
    ),
  );

  const tabs = [
    { key: "CLINICS", label: "Klinikat", count: clinics.length },
    { key: "APPOINTMENTS", label: "Terminet", count: appointments.length },
    { key: "MEDICAL_RECORDS", label: "Kartelat mjekësore", count: medicalRecords.length, },
    { key: "VACCINATIONS", label: "Vaksinimet", count: vaccinations.length, },
  ];

  return (
    <PageContainer
      title="Veterinaria"
      subtitle="Klinikat veterinare, terminet, kartelat mjekësore dhe vaksinimet."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko..."
      tabs={tabs}
      activeTab={tab}
      onTabChange={(newTab) => {
        setTab(newTab);
        setSelectedItem(null);
      }}
      onAdd={canModify ? handleAdd : null}
      onEdit={canModify ? handleEdit : null}
      onDelete={canModify ? handleDelete : null}
      addButtonText={`Shto ${
        tab === "CLINICS" ? "Klinikë" :
        tab === "APPOINTMENTS" ? "Termin" :
        tab === "MEDICAL_RECORDS" ? "Kartelë Mjekësore" :
        "Vaksinim"
      }`}
      updateButtonText={`Edito ${
        tab === "CLINICS" ? "Klinikë" :
        tab === "APPOINTMENTS" ? "Termin" :
        tab === "MEDICAL_RECORDS" ? "Kartelë Mjekësore" :
        "Vaksinim"
      }`}
      deleteButtonText={`Fshij ${
        tab === "CLINICS" ? "Klinikë" :
        tab === "APPOINTMENTS" ? "Termin" :
        tab === "MEDICAL_RECORDS" ? "Kartelë Mjekësore" :
        "Vaksinim"
      }`}
    >
      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        error={error}
        onRowClick={setSelectedItem}
        selectedId={selectedItem?.id}
      />

      {isModalOpen && (
        <UniversalForm
          title={
            formMode === "CREATE"
              ? "Shto rekord të ri"
              : "Edito rekordin"
          }
          fields={formFields[tab]}
          initialValues={
            formMode === "EDIT" ? selectedItem : {}
          }
          onSubmit={handleSubmit}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedItem(null);
          }}
        />
      )}

      <ConfirmDialog
        open={isConfirmOpen}
        title="Fshij rekordin?"
        message="A je i sigurt që dëshiron ta fshish këtë rekord?"
        confirmLabel="Po, fshije"
        cancelLabel="Anulo"
        danger={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </PageContainer>
  );
}

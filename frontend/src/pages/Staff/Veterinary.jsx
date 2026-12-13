import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getItems } from "../../services/api";

export default function Veterinary() {
  const [clinics, setClinics] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchVeterinaryData = async () => {
    setLoading(true);
    setError("");

    try {
      const [clinicsData, appointmentsData, recordsData, vaccinationsData] =
        await Promise.all([
          getItems("/clinics"),
          getItems("/appointments"),
          getItems("/medical-records"),
          getItems("/vaccinations"),
        ]);

      setClinics(clinicsData);
      setAppointments(appointmentsData);
      setMedicalRecords(recordsData);
      setVaccinations(vaccinationsData);
    } catch (err) {
      setError(err.message || "Gabim gjatë marrjes së të dhënave.");
    } finally {
      setLoading(false);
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
            { key: "vaccineName", label: "Vaksina" },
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
    {
      key: "MEDICAL_RECORDS",
      label: "Kartelat mjekësore",
      count: medicalRecords.length,
    },
    {
      key: "VACCINATIONS",
      label: "Vaksinimet",
      count: vaccinations.length,
    },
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
      onTabChange={setTab}
    >
      <DataTable columns={columns} data={rows} loading={loading} error={error} />
    </PageContainer>
  );
}

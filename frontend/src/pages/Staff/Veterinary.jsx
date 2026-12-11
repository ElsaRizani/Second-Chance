import { useState } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";

const mockClinics = [
  {
    id: 1,
    name: "Klinika Veterinare Prishtina",
    municipality: "Prishtinë",
    phone: "044 123 456",
    address: "Prishtinë",
  },
  {
    id: 2,
    name: "Veterinary Center",
    municipality: "Prizren",
    phone: "045 234 567",
    address: "Prizren",
  },
];

const mockAppointments = [
  {
    id: 1,
    dog: "Bubi",
    clinic: "Klinika Veterinare Prishtina",
    date: "2026-12-12",
    time: "10:00",
    status: "Në pritje",
  },
  {
    id: 2,
    dog: "Rex",
    clinic: "Veterinary Center",
    date: "2026-12-13",
    time: "12:30",
    status: "Konfirmuar",
  },
];

const mockMedicalRecords = [
  {
    id: 1,
    dog: "Bubi",
    diagnosis: "Infeksion i veshit",
    veterinarian: "Dr. Arben",
    date: "2026-12-10",
  },
  {
    id: 2,
    dog: "Rex",
    diagnosis: "Kontroll i përgjithshëm",
    veterinarian: "Dr. Vlora",
    date: "2026-12-09",
  },
];

const mockVaccinations = [
  {
    id: 1,
    dog: "Bubi",
    vaccine: "Rabies",
    date: "2026-12-01",
    nextDate: "2027-12-01",
  },
  {
    id: 2,
    dog: "Rex",
    vaccine: "DHPP",
    date: "2026-11-15",
    nextDate: "2027-11-15",
  },
];

export default function Veterinary() {
  const [tab, setTab] = useState("CLINICS");
  const [search, setSearch] = useState("");

  const sources = {
    CLINICS: mockClinics,
    APPOINTMENTS: mockAppointments,
    MEDICAL_RECORDS: mockMedicalRecords,
    VACCINATIONS: mockVaccinations,
  };

  const isClinics = tab === "CLINICS";
  const isAppointments = tab === "APPOINTMENTS";
  const isMedicalRecords = tab === "MEDICAL_RECORDS";
  const isVaccinations = tab === "VACCINATIONS";

  const source = sources[tab];

  const columns = isClinics
    ? [
        {
          key: "name",
          label: "Klinika",
          render: (name) => (
            <span className="font-medium text-gray-900">{name}</span>
          ),
        },
        { key: "municipality", label: "Komuna" },
        { key: "phone", label: "Telefoni" },
        { key: "address", label: "Adresa" },
      ]
    : isAppointments
      ? [
          {
            key: "dog",
            label: "Qeni",
            render: (dog) => (
              <span className="font-medium text-gray-900">{dog}</span>
            ),
          },
          { key: "clinic", label: "Klinika" },
          { key: "date", label: "Data" },
          { key: "time", label: "Ora" },
          { key: "status", label: "Statusi" },
        ]
      : isMedicalRecords
        ? [
            {
              key: "dog",
              label: "Qeni",
              render: (dog) => (
                <span className="font-medium text-gray-900">{dog}</span>
              ),
            },
            { key: "diagnosis", label: "Diagnoza" },
            { key: "veterinarian", label: "Veterineri" },
            { key: "date", label: "Data" },
          ]
        : [
            {
              key: "dog",
              label: "Qeni",
              render: (dog) => (
                <span className="font-medium text-gray-900">{dog}</span>
              ),
            },
            { key: "vaccine", label: "Vaksina" },
            { key: "date", label: "Data e vaksinimit" },
            { key: "nextDate", label: "Vaksinimi i ardhshëm" },
          ];

  const rows = source.filter((item) =>
    Object.values(item).some((val) =>
      String(val).toLowerCase().includes(search.toLowerCase()),
    ),
  );

  const tabs = [
    { key: "CLINICS", label: "Klinikat", count: mockClinics.length },
    { key: "APPOINTMENTS", label: "Terminet", count: mockAppointments.length },
    {
      key: "MEDICAL_RECORDS",
      label: "Kartelat mjekësore",
      count: mockMedicalRecords.length,
    },
    {
      key: "VACCINATIONS",
      label: "Vaksinimet",
      count: mockVaccinations.length,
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
      <DataTable columns={columns} data={rows} loading={false} error={null} />
    </PageContainer>
  );
}

import { useState } from "react";

import ClinicsTable from "./components/ClinicsTable";
import AppointmentsTable from "./components/AppointmentsTable";
import MedicalRecordsTable from "./components/MedicalRecordsTable";
import VaccinationsTable from "./components/VaccinationsTable";
import MainLayout from "../../layouts/MainLayout";

function Veterinary() {
  const [activeTab, setActiveTab] = useState("clinics");

  const tabs = [
    { id: "clinics", label: "Clinics" },
    { id: "appointments", label: "Appointments" },
    { id: "medical-records", label: "Medical Records" },
    { id: "vaccinations", label: "Vaccinations" },
  ];

  return (
    <MainLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Veterinary</h1>
        </div>

        <div className="mb-6 flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-1 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div>
          {activeTab === "clinics" && <ClinicsTable />}
          {activeTab === "appointments" && <AppointmentsTable />}
          {activeTab === "medical-records" && <MedicalRecordsTable />}
          {activeTab === "vaccinations" && <VaccinationsTable />}
        </div>
      </div>
    </MainLayout>
  );
}

export default Veterinary;

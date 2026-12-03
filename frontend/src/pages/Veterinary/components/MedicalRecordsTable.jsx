import { useEffect, useState } from "react";
import veterinaryService from "../../../services/veterinaryService";
import DataTable from "../../../components/common/Tables/DataTable";

function MedicalRecordsTable() {
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // this method gets all the medical records from the database using veterinaryService
  useEffect(() => {
    const fetchMedicalRecords = async () => {
      try {
        const data = await veterinaryService.getMedicalRecords();
        setMedicalRecords(data);
      } catch (err) {
        setError("Failed to load medical records.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMedicalRecords();
  }, []);

  // made the table layout using the table names from the backend
  const columns = [
    { key: "id", label: "ID" },
    { key: "dogName", label: "Dog" },
    { key: "veterinarianName", label: "Veterinarian" },
    { key: "vaccineName", label: "Vaccine" },
    { key: "diagnosis", label: "Diagnosis" },
  ];

  return (
    <DataTable
      columns={columns}
      data={medicalRecords}
      loading={loading}
      error={error}
    />
  );
}

export default MedicalRecordsTable;

import { useEffect, useState } from "react";
import veterinaryService from "../../../services/veterinaryService";
import DataTable from "../../../components/common/Tables/DataTable";

function ClinicsTable() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // this method gets all the clinics from the database using veterinaryService
  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const data = await veterinaryService.getClinics();
        setClinics(data);
      } catch (err) {
        setError("Failed to load clinics.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchClinics();
  }, []);

  // made the table layout using the table names from the backend
  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Clinic Name" },
    { key: "capacity", label: "Capacity" },
    { key: "numberOfDogs", label: "Number of Dogs" },
    { key: "address", label: "Address" },
    { key: "contact", label: "Contact" },
  ];

  return (
    <DataTable
      columns={columns}
      data={clinics}
      loading={loading}
      error={error}
    />
  );
}

export default ClinicsTable;

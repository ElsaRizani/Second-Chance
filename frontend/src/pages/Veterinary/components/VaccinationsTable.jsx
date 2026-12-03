import { useEffect, useState } from "react";
import veterinaryService from "../../../services/veterinaryService";
import DataTable from "../../../components/common/Tables/DataTable";

function VaccinationsTable() {
  const [vaccinations, setVaccinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // this method gets all the vaccinations from the database using veterinaryService
  useEffect(() => {
    const fetchVaccinations = async () => {
      try {
        const data = await veterinaryService.getVaccinations();
        setVaccinations(data);
      } catch (err) {
        setError("Failed to load vaccinations.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchVaccinations();
  }, []);

  // made the table layout using the table names from the backend
  const columns = [
    { key: "id", label: "ID" },
    { key: "dogName", label: "Dog" },
    { key: "vaccineName", label: "Vaccine" },
    { key: "dose", label: "Dose" },
    {
      key: "lastDoseDate",
      label: "Last Dose",
      render: (value) => (value ? value.replace("T", " ") : "-"),
    },
    {
      key: "nextDoseDate",
      label: "Next Dose",
      render: (value) => (value ? value.replace("T", " ") : "-"),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={vaccinations}
      loading={loading}
      error={error}
    />
  );
}

export default VaccinationsTable;

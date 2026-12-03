import { useEffect, useState } from "react";
import veterinaryService from "../../../services/veterinaryService";
import DataTable from "../../../components/common/Tables/DataTable";

function AppointmentsTable() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // this method gets all the appointments from the database using veterinaryService
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const data = await veterinaryService.getAppointments();
        setAppointments(data);
      } catch (err) {
        setError("Failed to load appointments.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  // made the table layout using the table names from the backend
  const columns = [
    { key: "id", label: "ID" },
    { key: "dogName", label: "Dog" },
    { key: "veterinarianName", label: "Veterinarian" },
    { key: "clinicName", label: "Clinic" },
    {
      key: "dateTime",
      label: "Date & Time",
      render: (value) => (value ? value.replace("T", " ") : "-"),
    },
    { key: "reason", label: "Reason" },
    {
      key: "status",
      label: "Status",
      render: (value) => (
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
          {value}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={appointments}
      loading={loading}
      error={error}
    />
  );
}

export default AppointmentsTable;

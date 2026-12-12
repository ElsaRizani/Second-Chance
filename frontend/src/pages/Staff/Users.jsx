import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import UniversalForm from "../../components/common/Dialogs/UniversalForm";
import { getItems, deleteItem, createItem } from "../../services/api";
import { filterData, generateUserTabs } from "./Utils";
import { getUserColumns } from "../../components/common/Tables/TableColumns";
import { useAuth } from "../../useAuth";

export default function Users() {
  const { user } = useAuth();
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    getItems("/users")
      .then((data) => {
        let parsedData = data;
        if (typeof data === "string") {
          try {
            parsedData = JSON.parse(data);
          } catch (e) {
            console.error("Gabim gjatë konvertimit të JSON:", e);
          }
        }

        if (Array.isArray(parsedData)) {
          setUsers(parsedData);
        } else {
          setUsers([]);
        }

        setLoading(false);
      })
      .catch((err) => {
        console.error("Gabim te /users:", err);
        setUsers([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = (userId) => {
    if (window.confirm("A je i sigurt që do ta fshish këtë përdorues?")) {
      deleteItem("/users", userId)
        .then(() => fetchUsers())
        .catch(() => alert("Nuk mund ta fshish përdoruesin."));
    }
  };

  const handleCreateStaff = (formData) => {
    const payload = {
      email: formData.email,
      passwordHash: formData.passwordHash,
      fullName: formData.fullName,
      jobTitle: formData.jobTitle,
      licenseNumber: null,
      clinicId: null
    };

    createItem("/staff", payload)
      .then(() => {
        setIsModalOpen(false);
        fetchUsers();
      })
      .catch((err) => alert("Gabim: " + err.message));
  };

  const filteredUsers = filterData(users, search, tab, tab === "CITIZENS" ? "CITIZEN" : "STAFF", "role");
  const tabs = generateUserTabs(users);

  const canModify = user?.role === "ADMIN" || user?.role === "SHELTER_MANAGER";
  const columns = getUserColumns(canModify ? handleDelete : null);

  const staffFields = [
    { key: "fullName", label: "Emri i plotë" },
    { key: "email", label: "Email", type: "email" },
    { key: "passwordHash", label: "Fjalëkalimi", type: "password" },
    {
      key: "jobTitle",
      label: "Pozita",
      type: "select",
      options: [
        { value: "SHELTER_MANAGER", label: "Menaxher Strehimoreje" },
        { value: "VETERINARIAN", label: "Veteriner" }
      ]
    },
  ];

  return (
    <PageContainer
      title="Përdoruesit"
      subtitle="Menaxho qytetarët dhe stafin."
      searchTerm={search}
      onSearchChange={setSearch}
      searchPlaceholder="Kërko sipas emrit ose email-it..."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
      onAdd={canModify ? () => setIsModalOpen(true) : null}
      addButtonText="Shto Staf"
    >
      <DataTable
        columns={columns}
        data={filteredUsers}
        loading={loading}
        error={error}
      />

      {isModalOpen && (
        <UniversalForm
          title="Shto Staf të Ri"
          fields={staffFields}
          onSubmit={handleCreateStaff}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </PageContainer>
  );
}
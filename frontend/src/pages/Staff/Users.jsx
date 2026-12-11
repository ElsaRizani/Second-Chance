import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import { getItems, deleteItem, createItem } from "../../services/api";
import { filterData, generateUserTabs } from "./Utils";
import { getUserColumns } from "../../components/common/Tables/TableColumns";
import FormModal from "../../components/common/Dialogs/FormModal";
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
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        setError("Nuk mund të merren përdoruesit.");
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
      jobTitle: formData.jobTitle === "Veteriner" ? "VETERINARIAN" : "SHELTER_MANAGER",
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
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {canModify && (
        <div className="mb-4 flex justify-end">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#C8AD7F] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#b59b6f] transition-colors"
          >
            + Shto Staf
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={filteredUsers}
        loading={loading}
        error={error}
      />

      {isModalOpen && (
        <FormModal
          title="Shto Staf të Ri"
          fields={staffFields}
          initial={{ fullName: "", email: "", passwordHash: "", jobTitle: "SHELTER_MANAGER" }}
          onSave={handleCreateStaff}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </PageContainer>
  );
}
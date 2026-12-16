import { useState, useEffect } from "react";
import PageContainer from "../../components/layout/PageContainer";
import DataTable from "../../components/common/Tables/DataTable";
import UniversalForm from "../../components/common/Dialogs/UniversalForm";
import { getItems, deleteItem, createItem, updateItem, } from "../../services/api";
import { filterData, generateUserTabs } from "./Utils";
import { getUserColumns } from "../../components/common/Tables/TableColumns";
import { useAuth } from "../../useAuth";
import ConfirmDialog from "../../components/common/Dialogs/ConfirmDialog";

export default function Users() {
  const { user } = useAuth();
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formMode, setFormMode] = useState("CREATE");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getItems("/users");
      const parsedData = typeof data === "string" ? JSON.parse(data) : data;
      setUsers(Array.isArray(parsedData) ? parsedData : []);
    } catch (err) {
      console.error("Gabim te /users:", err);
      setError("Nuk mund të ngarkohen përdoruesit.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateStaff = async (formData) => {
    try {
      const payload = {
        email: formData.email,
        passwordHash: formData.password,
        fullName: formData.fullName,
        jobTitle: formData.jobTitle,
        licenseNumber: null,
        clinicId: null,
      };

      await createItem("/staff", payload);

      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      alert("Gabim gjatë krijimit: " + err.message);
    }
  };

  const handleEdit = () => {
    if (!selectedUser) {
      alert("Zgjidh një përdorues nga tabela fillimisht.");
      return;
    }
    setFormMode("EDIT");
    setIsModalOpen(true);
  };

  const handleUpdateStaff = async (formData) => {
    try {
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        jobTitle: formData.jobTitle,
      };

      await updateItem("/staff", selectedUser.id, payload);

      setIsModalOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      alert("Gabim gjatë përditësimit: " + err.message);
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedUser) {
      alert("Zgjidh një përdorues nga tabela fillimisht.");
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteItem("/users", selectedUser.id);

      setSelectedUser(null);
      setIsConfirmOpen(false);
      fetchUsers();
    } catch (err) {
      alert("Nuk mund ta fshish përdoruesin: " + err.message);
    }
  };

  const filteredUsers = filterData(
    users,
    search,
    tab,
    tab === "CITIZENS" ? "CITIZEN" : "STAFF",
    "role"
  );

  const tabs = generateUserTabs(users);

  const canModify = user?.role === "ADMIN" || user?.role === "SHELTER_MANAGER";

  const columns = getUserColumns(
    canModify ? handleDeleteSelected : null,
    canModify ? handleEdit : null
  );

  const staffFields = [
    { key: "fullName", label: "Emri i plotë" },
    { key: "email", label: "Email", type: "email" },
    { key: "password", label: "Fjalëkalimi", type: "password", required: formMode === "CREATE", },
    { key: "jobTitle", label: "Pozita", type: "select",
      options: [
        { value: "SHELTER_MANAGER", label: "Menaxher Strehimoreje", },
        { value: "VETERINARIAN", label: "Veteriner", },
      ],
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
      onTabChange={(newTab) => {setTab(newTab); setSelectedUser(null);}}
      onAdd={ canModify ? () => {
              setFormMode("CREATE");
              setSelectedUser(null);
              setIsModalOpen(true);
            } : null }
      onEdit={canModify ? handleEdit : null}
      onDelete={canModify ? handleDeleteSelected : null}
      addButtonText={`Shto ${ tab === "CITIZENS" ? "Qytetarë" : "Staf" }`}
      updateButtonText={`Edito ${ tab === "CITIZENS" ? "Qytetarë" : "Staf" }`}
      deleteButtonText={`Fshij ${ tab === "CITIZENS" ? "Qytetarë" : "Staf" }`}
    >
      <DataTable
        columns={columns}
        data={filteredUsers}
        loading={loading}
        error={error}
        onRowClick={setSelectedUser}
        selectedId={selectedUser?.id}
      />

      {isModalOpen && (
        <UniversalForm
          title={
            formMode === "CREATE"
              ? "Shto Staf të Ri"
              : "Edito Stafin"
          }
          fields={staffFields}
          initialValues={
            formMode === "EDIT" ? selectedUser : {}
          }
          onSubmit={
            formMode === "CREATE"
              ? handleCreateStaff
              : handleUpdateStaff
          }
          onClose={() => {
            setIsModalOpen(false);
            setSelectedUser(null);
          }}
        />
      )}

      <ConfirmDialog
        open={isConfirmOpen}
        title="Fshij përdoruesin?"
        message={`A je i sigurt që dëshiron ta fshish përdoruesin ${selectedUser?.fullName}?`}
        confirmLabel="Po, fshije"
        cancelLabel="Anulo"
        danger={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </PageContainer>
  );
}
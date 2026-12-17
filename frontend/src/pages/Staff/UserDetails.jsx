import DetailsPage from "./DetailsPage";

export default function UserDetails() {
    return (
        <DetailsPage
            endpoint="/users"
            title="Detajet e Përdoruesit"
            fields={[
                { key: "fullName", label: "Emri i plotë" },
                { key: "email", label: "Email" },
                { key: "role", label: "Roli" },
                { key: "jobTitle", label: "Pozita" },
            ]}

            historyEndpoint="/adoptions/applications"
            historyTitle="Aplikimet për Adoptim"
            historyFields={[
                { key: "dogName", label: "Qeni" },
                { key: "status", label: "Statusi" },
                { key: "applicationDate", label: "Data" },
            ]}
            onEdit={(item) => navigate(`/dogs/edit/${item.id}`)}
            onDelete={(item) => handleDelete(item.id)}
        />
    );
}
import { useNavigate } from "react-router-dom";
import { deleteItem, updateItem } from "../../services/api";
import DetailsPage from "./DetailsPage";

export default function UserDetails() { const navigate = useNavigate();
    const handleDelete = async (item) => {
        if (!window.confirm("A je i sigurt që dëshiron ta fshish këtë përdorues?")) {
            return;
        }

        try {
            await deleteItem("/users", item.id);
            navigate("/users");
        } catch (error) {
            console.error("Gabim gjatë fshirjes:", error);
            alert("Përdoruesi nuk mund të fshihet.");
        }
    };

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
            onEdit={(item) => navigate(`/users/edit/${item.id}`)}
            onDelete={handleDelete}
            updateButtonText="Edito përdoruesin"
            deleteButtonText="Fshij përdoruesin"
        />
    );
}
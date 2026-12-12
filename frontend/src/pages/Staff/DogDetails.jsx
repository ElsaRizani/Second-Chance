import DetailsPage from "./DetailsPage";

export default function DogDetails() {
    return (
        <DetailsPage
            endpoint="/dogs"
            title="Detajet e Qenit"
            fields={[
                { key: "name", label: "Emri" },
                { key: "breed", label: "Raca" },
                { key: "estimatedAge", label: "Mosha" },
                { key: "healthCondition", label: "Gjendja shëndetësore" },
                { key: "status", label: "Statusi" },
                { key: "shelterName", label: "Strehimoreja" },
            ]}
        />
    );
}
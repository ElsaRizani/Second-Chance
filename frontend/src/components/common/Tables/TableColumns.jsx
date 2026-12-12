import React from "react";
import ActionsColumn from "./ActionsColumn";

export const getUserColumns = (handleDelete) => [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "fullName", label: "Emri", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "email", label: "Email" },
    {
        key: "role",
        label: "Roli",
        render: (role, row) => {
            if (role === "STAFF") {
                const title = row.jobTitle === "SHELTER_MANAGER" ? "Menaxher" :
                    row.jobTitle === "VETERINARIAN" ? "Veteriner" : "Staf";
                return <span className="font-medium text-blue-600">{title}</span>;
            }
            return role === "ADMIN" ? "Admin" : "Qytetar";
        }
    },
    {
        key: "actions",
        label: "Veprime",
        render: (_, row) => <ActionsColumn row={row} viewPath="/perdoruesit" onDelete={handleDelete} />
    }
];

export const getShelterColumns = (handleDelete) => [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "name", label: "Strehimorja", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "municipality", label: "Komuna" },
    { key: "capacity", label: "Kapaciteti" },
    { key: "managerName", label: "Menaxheri" },
    {
        key: "actions",
        label: "Veprime",
        render: (_, row) => <ActionsColumn row={row} viewPath="/strehimoret" onDelete={handleDelete} />
    }
];

export const getDogColumns = (handleDelete) => [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "name", label: "Emri", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "breed", label: "Raca" },
    { key: "estimatedAge", label: "Mosha", render: (age) => age ? `${age} vjeç` : "-" },
    { key: "shelterName", label: "Strehimorja" },
    {
        key: "actions",
        label: "Veprime",
        render: (_, row) => <ActionsColumn row={row} viewPath="/qente-staf" onDelete={handleDelete} />
    }
];

export const getToolColumns = () => [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "type", label: "Mjeti" },
    { key: "quantity", label: "Në stok" },
    {
        key: "actions",
        label: "Veprime",
        render: (_, row) => <ActionsColumn row={row} viewPath="/mjetet" />
    }
];

export const getDonationColumns = () => [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "donor", label: "Donatori", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "amount", label: "Shuma", render: (amount) => <span className="font-semibold text-green-700">{amount} €</span> },
    { key: "date", label: "Data" },
    { key: "status", label: "Statusi" },
];

export const getPaymentColumns = () => [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "donationId", label: "Donacioni", render: (id) => `#${id}` },
    { key: "transactionId", label: "Transaksioni" },
    { key: "amount", label: "Shuma", render: (amount) => `${amount} €` },
    { key: "date", label: "Data" },
    { key: "status", label: "Statusi" },
];
import React from "react";

const ActionButtons = ({ onDelete }) => (
    <div className="flex gap-2">
        <button
            onClick={onDelete}
            className="text-red-600 hover:text-red-800 font-medium text-xs"
        >
            Fshij
        </button>
    </div>
);

export const getUserColumns = (handleDelete) => [
    { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
    { key: "fullName", label: "Emri", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: "email", label: "Email" },
    { key: "role", label: "Roli" },
    {
        key: "actions",
        label: "Veprime",
        render: (_, row) => handleDelete ? <ActionButtons onDelete={() => handleDelete(row.id)} /> : "—"
    }
];

//donation columns
export const getDonationColumns = () => [
  { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
  { key: "donor", label: "Donatori", render: (name) => <span className="font-medium text-gray-900">{name}</span> },
  { key: "amount", label: "Shuma", render: (amount) => <span className="font-semibold text-green-700">{amount} €</span> },
  { key: "date", label: "Data" },
  { key: "status", label: "Statusi" },
];

//payment columns
export const getPaymentColumns = () => [
  { key: "id", label: "#", render: (id) => <span className="text-gray-400">#{id}</span> },
  { key: "donationId", label: "Donacioni", render: (id) => `#${id}` },
  { key: "transactionId", label: "Transaksioni" },
  { key: "amount", label: "Shuma", render: (amount) => `${amount} €` },
  { key: "date", label: "Data" },
  { key: "status", label: "Statusi" },
];
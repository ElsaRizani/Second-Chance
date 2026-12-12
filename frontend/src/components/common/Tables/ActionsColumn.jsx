import { useNavigate } from "react-router-dom";

export default function ActionsColumn({ row, viewPath, onDelete }) {
    const navigate = useNavigate();

    return (
        <div className="flex gap-3">
            {viewPath && (
                <button
                    onClick={() => navigate(`${viewPath}/${row.id}`)}
                    className="text-[#6B5738] hover:text-[#4A3C27] font-medium text-xs hover:underline"
                >
                    Shiko
                </button>
            )}
            {onDelete && (
                <button
                    onClick={() => onDelete(row.id)}
                    className="text-red-600 hover:text-red-800 font-medium text-xs hover:underline"
                >
                    Fshij
                </button>
            )}
        </div>
    );
}
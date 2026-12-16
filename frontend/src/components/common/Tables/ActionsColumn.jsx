import { useNavigate } from "react-router-dom";

export default function ActionsColumn({ row, viewPath }) {
    const navigate = useNavigate();

    return (
        <div>
            {viewPath && (
                <button
                    onClick={() => navigate(`${viewPath}/${row.id}`)}
                    className="text-[#6B5738] hover:text-[#4A3C27] font-medium text-xs hover:underline cursor-pointer"
                >
                    Shiko
                </button>
            )}
        </div>
    );
}
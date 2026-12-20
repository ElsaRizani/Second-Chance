import { useNavigate } from "react-router-dom";

export default function ActionsColumn({ row, viewPath, onClick }) {
    const navigate = useNavigate();

    const handleClick = () => {
        if (onClick) {
            onClick(row);
        } else if (viewPath) {
            navigate(`${viewPath}/${row.id}`);
        }
    };

    return (
        <div>
            {(viewPath || onClick) && (
                <button
                    type="button"
                    onClick={handleClick}
                    className="text-[#6B5738] hover:text-[#4A3C27] font-medium text-xs hover:underline cursor-pointer"
                >
                    Shiko
                </button>
            )}
        </div>
    );
}
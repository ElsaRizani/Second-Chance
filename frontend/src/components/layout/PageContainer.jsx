import { useAuth } from "../../useAuth";
import { PlusIcon, PencilIcon, TrashIcon  } from "@heroicons/react/24/outline";
export default function PageContainer({
  title,
  subtitle,
  searchTerm,
  onSearchChange,
  searchPlaceholder,
  tabs,
  activeTab,
  onTabChange,
  onAdd,
  onEdit,
  onDelete,
  children,
  addButtonText,
  updateButtonText,
  deleteButtonText,
}) {
  const { user, loading } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex sm:flex-row sm:justify-between gap-4 mb-6 items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#6B5738]">{title}</h1>
          {subtitle && <p className="mt-1 text-gray-500">{subtitle}</p>}
        </div>

        <div className="flex flex-col items-end">
          <span className="hidden text-sm text-gray-600 md:block">
            {user.fullName}
          </span>
          {onSearchChange && (
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder || "Kërko..."}
              className="w-full sm:w-72 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
            />
          )}
        </div>
      </div>
      {tabs && (
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                activeTab === tab.key
                  ? "bg-[#C8AD7F] text-white"
                  : "bg-white text-gray-600 shadow-sm hover:bg-[#F3ECDF]"
              } cursor-pointer`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-2">{tab.count}</span>
              )}
            </button>
          ))}
        </div>
      )}
      <div className="m-10 flex justify-around">
        {onAdd && (
          <button onClick={onAdd} className="whitespace-nowrap bg-[#C8AD7F] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#b59b6f] transition-colors flex gap-1 items-center cursor-pointer"><PlusIcon width={20} height={20} />{addButtonText || " + Shto"}</button>
        )}

        {onEdit && (
          <button onClick={onEdit} className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 flex gap-1 items-center cursor-pointer">
            <PencilIcon width={20} height={20} />{updateButtonText || "Edito"}
          </button>
        )}

        {onDelete && (
          <button onClick={onDelete} className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 flex gap-1 items-center cursor-pointer">
            <TrashIcon width={20} height={20} />{deleteButtonText || "Fshij"}
          </button>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}
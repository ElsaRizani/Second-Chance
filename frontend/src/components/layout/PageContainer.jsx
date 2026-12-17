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
  children,
  addButtonText,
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
        <div className="flex justify-between">
          <div className="flex flex-wrap gap-2 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.key
                    ? "bg-[#F3ECDF] text-[#6B5738]"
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
          <div>
            {onAdd && (
              <button onClick={onAdd} className="whitespace-nowrap text-[#6B5738] px-4 py-2 rounded-lg border-2 border-[#F3ECDF] font-medium hover:bg-[#F3ECDF] transition-colors flex gap-1 items-center cursor-pointer"><PlusIcon width={20} height={20} />{addButtonText || " + Shto"}</button>
            )}
          </div>
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}
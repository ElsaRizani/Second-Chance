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
    addButtonText,
    children
}) {
    return (
        <div className="max-w-6xl mx-auto px-4 py-8">

            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#6B5738]">{title}</h1>
                    {subtitle && <p className="mt-1 text-gray-500">{subtitle}</p>}
                </div>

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
            {onAdd && (
                <button
                    onClick={onAdd}
                    className="whitespace-nowrap bg-[#C8AD7F] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#b59b6f] transition-colors"
                >
                    + {addButtonText || " + Shto"}
                </button>
            )}

            {tabs && (
                <div className="flex flex-wrap gap-2 mb-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => onTabChange(tab.key)}
                            className={`rounded-full px-4 py-2 text-sm font-medium transition ${activeTab === tab.key
                                ? "bg-[#C8AD7F] text-[#4A3C27]"
                                : "bg-white text-gray-600 shadow-sm hover:bg-[#F3ECDF]"
                                }`}
                        >
                            {tab.label}
                            {tab.count !== undefined && <span className="ml-2 opacity-70">{tab.count}</span>}
                        </button>
                    ))}
                </div>
            )}

            <div>
                {children}
            </div>
        </div>
    );
}
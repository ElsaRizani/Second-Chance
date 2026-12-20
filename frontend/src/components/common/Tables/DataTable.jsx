import { useState, useEffect, useMemo } from "react";
import { ChevronLeftIcon, ChevronRightIcon, } from "@heroicons/react/24/outline";

function DataTable({ columns, data = [], loading, error }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("id");
  const [sortDirection, setSortDirection] = useState("desc");
  const rowsPerPage = 10;
  const sortedData = useMemo(() => {
    if (!sortBy) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (aValue == null) return 1;
      if (bValue == null) return -1;

      let comparison;

      if (
        typeof aValue === "number" &&
        typeof bValue === "number"
      ) {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue).localeCompare(
          String(bValue),
          undefined,
          { numeric: true, sensitivity: "base" }
        );
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [data, sortBy, sortDirection]);

  const totalPages = Math.ceil(sortedData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const currentData = sortedData.slice(startIndex, startIndex + rowsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [data, sortBy, sortDirection]);

  if (loading) {
    return (
      <div className="py-10 text-center text-gray-500">
        Loading data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-10 text-center text-red-500">
        {error}
      </div>
    );
  }

  if(data.length === 0){
    return (
      <div className="py-10 text-center text-gray-500">
        No records found.
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 mb-4">
        <div className="flex items-center gap-2">
          <label htmlFor="sortBy" className="text-sm text-gray-600">
            Sort by:
          </label>

          <select
            id="sortBy"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[#C8AD7F] bg-white text-[#6B5738] focus:outline-none cursor-pointer"
          >
            {columns.map((column) => (
              <option key={column.key} value={column.key}>
                {column.label === "#" ? "ID" : column.label}
              </option>
            ))}
          </select>
        </div>

        <select
          value={sortDirection}
          onChange={(e) => setSortDirection(e.target.value)}
          disabled={!sortBy}
          className="px-3 py-2 text-sm rounded-lg border border-[#C8AD7F] bg-white text-[#6B5738] focus:outline-none disabled:opacity-50 cursor-pointer"
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-left text-sm bg-white">
          <thead className="bg-[#F3ECDF] text-[#6B5738]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-5 py-3 font-semibold whitespace-normal"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {currentData.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-5 py-3 text-gray-700 whitespace-normal"
                  >
                    {column.render
                      ? column.render(row[column.key], row)
                      : row[column.key] ?? "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
        <p className="text-sm text-gray-500">
          Showing {startIndex + 1} to{" "}
          {Math.min(startIndex + rowsPerPage, sortedData.length)} of{" "}
          {sortedData.length} records
        </p>

        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border bg-white border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>

            <span className="text-sm text-gray-600 px-2">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border bg-white border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default DataTable;
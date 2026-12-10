import { useState } from "react";
import { Link } from "react-router-dom";

export function AddButton({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="whitespace-nowrap rounded-lg bg-[#C8AD7F] px-4 py-2.5 text-sm font-semibold text-[#4A3C27] transition hover:bg-[#D2BA8F]"
    >
      + {children}
    </button>
  );
}

export function ActionButtons({ onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-2">
      <button
        type="button"
        onClick={onEdit}
        className="rounded-lg border border-[#E7D9BF] px-3 py-1.5 text-xs font-semibold text-[#6B5738] transition hover:bg-[#F3ECDF]"
      >
        Edito
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
      >
        Fshij
      </button>
    </div>
  );
}

export function FormModal({ title, fields, initial, validate, onSave, onClose }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, initial?.[f.key] ?? (f.options ? f.options[0].value : "")]))
  );
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const result = {};
    for (const f of fields) {
      const raw = String(values[f.key]).trim();
      if (raw === "") return setError(`Fusha "${f.label}" është e detyrueshme.`);
      if (f.type === "number") {
        const n = Number(raw);
        if (!Number.isInteger(n) || n < 0) return setError(`"${f.label}" duhet të jetë numër i plotë pozitiv.`);
        result[f.key] = n;
      } else {
        result[f.key] = raw;
      }
    }
    const message = validate?.(result);
    if (message) return setError(message);
    onSave(result);
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg"
      >
        <h2 className="text-lg font-semibold text-[#6B5738]">{title}</h2>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
        )}

        <div className="mt-4 space-y-4">
          {fields.map((f) => (
            <label key={f.key} className="block text-sm font-medium text-gray-700">
              {f.label}
              {f.options ? (
                <select
                  value={values[f.key]}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                  className={inputClass}
                >
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type ?? "text"}
                  min={f.type === "number" ? 0 : undefined}
                  value={values[f.key]}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                  className={inputClass}
                />
              )}
            </label>
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">
            Anulo
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#C8AD7F] px-4 py-2 text-sm font-semibold text-[#4A3C27] transition hover:bg-[#D2BA8F]"
          >
            Ruaj
          </button>
        </div>
      </form>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-[#6B5738]">{title}</h1>
        {subtitle && <p className="mt-1 text-gray-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// tailwind si njeh klasat dinamike
const gridCols = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };

export function StatCards({ stats }) {
  return (
    <div className={`mt-6 grid grid-cols-1 sm:grid-cols-2 ${gridCols[Math.min(stats.length, 4)]} gap-4`}>
      {stats.map((s) => {
        const content = (
          <>
            <p className="text-2xl font-bold text-[#6B5738]">{s.value}</p>
            <p className="mt-1 text-sm text-gray-500">
              {s.label}
              {s.to && " →"}
            </p>
          </>
        );
        return s.to ? (
          <Link key={s.label} to={s.to} className="rounded-2xl bg-white p-5 shadow-sm transition hover:bg-[#F3ECDF]">
            {content}
          </Link>
        ) : (
          <div key={s.label} className="rounded-2xl bg-white p-5 shadow-sm">
            {content}
          </div>
        );
      })}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            active === tab.key
              ? "bg-[#C8AD7F] text-[#4A3C27]"
              : "bg-white text-gray-600 shadow-sm hover:bg-[#F3ECDF]"
          }`}
        >
          {tab.label}
          {tab.count !== undefined && <span className="ml-2 opacity-70">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full sm:w-72 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
    />
  );
}

export function StatusBadge({ status, styles }) {
  const style = styles[status] ?? { label: status, className: "bg-gray-100 text-gray-700" };
  return (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}>
      {style.label}
    </span>
  );
}

export function AdminTable({ columns, rows, empty = "Nuk ka të dhëna.", pageSize = 5 }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, totalPages);
  const pageRows = rows.slice((current - 1) * pageSize, current * pageSize);

  return (
    <>
      <TableBody columns={columns} rows={pageRows} empty={empty} />
      {totalPages > 1 && <Pagination page={current} totalPages={totalPages} onChange={setPage} />}
    </>
  );
}

function Pagination({ page, totalPages, onChange }) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const base = "min-w-9 rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:opacity-40";

  return (
    <div className="mt-4 flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${base} bg-white text-gray-600 shadow-sm hover:bg-[#F3ECDF]`}
      >
        ‹ Para
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          className={`${base} ${p === page ? "bg-[#C8AD7F] text-[#4A3C27]" : "bg-white text-gray-600 shadow-sm hover:bg-[#F3ECDF]"}`}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${base} bg-white text-gray-600 shadow-sm hover:bg-[#F3ECDF]`}
      >
        Pas ›
      </button>
    </div>
  );
}

function TableBody({ columns, rows, empty }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
      {rows.length === 0 ? (
        <p className="p-8 text-center text-gray-400">{empty}</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-[#FAF7F1] text-left text-gray-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="px-5 py-3 font-medium whitespace-nowrap">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3ECDF]">
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((c) => (
                  <td key={c.key} className="px-5 py-4 text-gray-700">
                    {c.render ? c.render(row) : (row[c.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

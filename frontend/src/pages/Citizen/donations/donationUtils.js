export const toNumber = (text) => Number(String(text).trim().replace(",", "."));

// njejt si ne backend
export function validateAmount(amount, confirmAmount) {
  if (!String(amount).trim() || !String(confirmAmount).trim()) return "Shkruaj shumën dhe konfirmimin.";
  if (!/^\d+([.,]\d{1,2})?$/.test(String(amount).trim())) {
    return "Shuma duhet të jetë numër, me më së shumti 2 shifra pas presjes.";
  }
  if (toNumber(amount) !== toNumber(confirmAmount)) return "Shuma e konfirmuar nuk përputhet me shumën.";
  if (toNumber(amount) < 0.5) return "Shuma minimale është 0.50 €.";
  if (toNumber(amount) > 999999.99) return "Shuma maksimale është 999999.99 €.";
  return "";
}

export const inputClass =
  "mt-1 w-full rounded-lg border border-[#DCC6A0] bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]";

export const euro = (value) => (value == null ? "—" : `${Number(value).toFixed(2)} €`);

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

export const STATUS = {
  PENDING: { label: "Në pritje", color: "bg-yellow-100 text-yellow-800" },
  COMPLETED: { label: "E kryer", color: "bg-green-100 text-green-800" },
  SUCCESSFUL: { label: "E suksesshme", color: "bg-green-100 text-green-800" },
  ACTIVE: { label: "Aktiv", color: "bg-green-100 text-green-800" },
  RECEIVED: { label: "E pranuar", color: "bg-green-100 text-green-800" },
  PAUSED: { label: "Pauzuar", color: "bg-blue-100 text-blue-800" },
  FAILED: { label: "Dështoi", color: "bg-red-100 text-red-700" },
  CANCELLED: { label: "Anuluar", color: "bg-gray-100 text-gray-600" },
};

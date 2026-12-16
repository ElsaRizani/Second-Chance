import { STATUS, inputClass } from "./donationUtils";

export function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, color: "bg-gray-100 text-gray-600" };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.color}`}>{s.label}</span>;
}

export function ErrorBox({ message }) {
  if (!message) return null;
  return <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>;
}

export function SuccessBox({ message }) {
  if (!message) return null;
  return <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{message}</p>;
}

export function Field({ label, children }) {
  return (
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {children}
    </label>
  );
}

// shuma dy her, paste ndalohet te konfirmimi
export function AmountInputs({ amount, confirmAmount, onAmount, onConfirm, label = "Shuma (€)" }) {
  return (
    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Field label={label}>
        <input
          type="text"
          inputMode="decimal"
          value={amount}
          onChange={(e) => onAmount(e.target.value)}
          placeholder="psh. 15"
          className={inputClass}
        />
      </Field>
      <Field label="Konfirmo shumën (€)">
        <input
          type="text"
          inputMode="decimal"
          value={confirmAmount}
          onChange={(e) => onConfirm(e.target.value)}
          onPaste={(e) => e.preventDefault()}
          placeholder="shkruaje përsëri"
          className={inputClass}
        />
      </Field>
    </div>
  );
}

export function SubmitButton({ loading, children, loadingText }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mt-6 w-full rounded-lg bg-[#C8AD7F] py-3 font-semibold text-[#4A3C27] hover:bg-[#B89A6A] disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {loading ? loadingText : children}
    </button>
  );
}

export function SmallButton({ onClick, children, danger, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
        danger
          ? "border-red-200 text-red-700 hover:bg-red-50"
          : "border-[#DCC6A0] text-[#6B5738] hover:bg-[#FAF7F1]"
      } cursor-pointer`}
    >
      {children}
    </button>
  );
}

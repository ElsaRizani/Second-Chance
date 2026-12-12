import { useState } from "react";
import { startDonationCheckout } from "../../services/donationService";

const causes = [
  {
    title: "Ushqim",
    text: "Ushqim i përditshëm për qentë në strehimore.",
  },
  {
    title: "Kujdes veterinar",
    text: "Vaksina, sterilizim dhe trajtim për qentë e plagosur ose të sëmurë.",
  },
  {
    title: "Strehim",
    text: "Kafaze, batanije dhe mirëmbajtje e strehimoreve gjatë gjithë vitit.",
  },
];

const amounts = [5, 10, 25, 50];

// njejt si ne backend
const toNumber = (text) => Number(text.trim().replace(",", "."));

function validate(amount, confirmAmount) {
  if (!amount.trim() || !confirmAmount.trim()) return "Shkruaj shumën dhe konfirmimin.";
  if (!/^\d+([.,]\d{1,2})?$/.test(amount.trim())) return "Shuma duhet të jetë numër, me më së shumti 2 shifra pas presjes.";
  if (toNumber(amount) !== toNumber(confirmAmount)) return "Shuma e konfirmuar nuk përputhet me shumën.";
  if (toNumber(amount) < 0.5) return "Shuma minimale është 0.50 €.";
  if (toNumber(amount) > 999999.99) return "Shuma maksimale është 999999.99 €.";
  return "";
}

export default function Donations() {
  const [amount, setAmount] = useState("");
  const [confirmAmount, setConfirmAmount] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const pickAmount = (value) => {
    setAmount(String(value));
    setConfirmAmount("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const msg = validate(amount, confirmAmount);
    if (msg) {
      setError(msg);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const result = await startDonationCheckout(toNumber(amount), toNumber(confirmAmount));
      window.location.href = result.checkoutUrl;
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Donacionet</h1>
      <p className="mt-1 text-gray-500">
        Çdo donacion ndihmon një qen të marrë kujdes, strehim dhe një shans të dytë.
      </p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {causes.map((cause) => (
          <div key={cause.title} className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">{cause.title}</h2>
            <p className="mt-2 text-sm text-gray-600">{cause.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 rounded-2xl bg-white p-6 md:p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-[#6B5738]">Bëj një donacion</h2>
        <p className="mt-1 text-sm text-gray-500">Zgjidh një shumë ose shkruaj tënden.</p>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {amounts.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => pickAmount(value)}
              className={`rounded-lg border py-3 font-semibold transition ${
                toNumber(amount) === value
                  ? "border-[#6B5738] bg-[#F3ECDF] text-[#6B5738]"
                  : "border-[#DCC6A0] text-[#6B5738] hover:bg-[#FAF7F1]"
              }`}
            >
              {value} €
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-sm font-medium text-gray-700">
            Shuma (€)
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="psh. 15"
              className="mt-1 w-full rounded-lg border border-[#DCC6A0] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]"
            />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Konfirmo shumën (€)
            <input
              type="text"
              inputMode="decimal"
              value={confirmAmount}
              onChange={(e) => setConfirmAmount(e.target.value)}
              onPaste={(e) => e.preventDefault()}
              placeholder="shkruaje përsëri"
              className="mt-1 w-full rounded-lg border border-[#DCC6A0] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#C8AD7F]"
            />
          </label>
        </div>

        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-[#C8AD7F] py-3 font-semibold text-[#4A3C27] hover:bg-[#B89A6A] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Duke të dërguar te pagesa..." : "Dhuro"}
        </button>

        <p className="mt-4 text-center text-sm text-gray-400">
          Pagesa bëhet në mënyrë të sigurt përmes Stripe.
        </p>
      </form>
    </div>
  );
}
import { useState } from "react";
import { startDonationCheckout } from "../../../services/donationService";
import { toNumber, validateAmount } from "./donationUtils";
import { AmountInputs, ErrorBox, SubmitButton } from "./DonationUI";

const amounts = [5, 10, 25, 50];

export default function DonateForm() {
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
    const msg = validateAmount(amount, confirmAmount);
    if (msg) return setError(msg);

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
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 md:p-8 shadow-sm">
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

      <AmountInputs
        amount={amount}
        confirmAmount={confirmAmount}
        onAmount={setAmount}
        onConfirm={setConfirmAmount}
      />

      <ErrorBox message={error} />
      <SubmitButton loading={loading} loadingText="Duke të dërguar te pagesa...">
        Dhuro
      </SubmitButton>

      <p className="mt-4 text-center text-sm text-gray-400">Pagesa bëhet në mënyrë të sigurt përmes Stripe.</p>
    </form>
  );
}

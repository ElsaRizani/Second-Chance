import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { ErrorBox } from "./DonationUI";

// ngarkohet veq njeher, jashte komponentit
const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

// forma e stripe brenda faqes, pas pageses stripe e qon userin te faqja e suksesit
export default function EmbeddedPayment({ title, clientSecret, onCancel }) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  const handleCancel = () => {
    setCancelling(true);
    setError("");
    onCancel().catch((err) => {
      setError(err.message);
      setCancelling(false);
    });
  };

  return (
    <div className="rounded-2xl bg-white p-6 md:p-8 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#6B5738]">{title}</h2>
          <p className="mt-1 text-sm text-gray-500">Plotëso të dhënat e kartelës për ta përfunduar pagesën.</p>
        </div>
        <button
          type="button"
          onClick={handleCancel}
          disabled={cancelling}
          className="shrink-0 rounded-lg border border-[#DCC6A0] px-3 py-1.5 text-sm font-semibold text-[#6B5738] hover:bg-[#FAF7F1] disabled:opacity-50"
        >
          {cancelling ? "Duke anuluar..." : "Anulo"}
        </button>
      </div>

      <ErrorBox message={error} />

      <div className="mt-5">
        {stripePromise ? (
          <EmbeddedCheckoutProvider stripe={stripePromise} options={{ clientSecret }}>
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        ) : (
          <ErrorBox message="Pagesat nuk janë konfiguruar (mungon VITE_STRIPE_PUBLISHABLE_KEY)." />
        )}
      </div>
    </div>
  );
}

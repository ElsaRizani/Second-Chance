import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { changeSponsorship, getDogs, startSponsorshipCheckout } from "../../../services/donationService";
import { euro, inputClass, toNumber, validateAmount } from "./donationUtils";
import { AmountInputs, ErrorBox, Field, SubmitButton } from "./DonationUI";
import EmbeddedPayment from "./EmbeddedPayment";

export default function SponsorForm() {
  const navigate = useNavigate();
  const [checkout, setCheckout] = useState(null);
  const [dogs, setDogs] = useState([]);
  const [dogsError, setDogsError] = useState("");
  const [dogId, setDogId] = useState("");
  const [amount, setAmount] = useState("");
  const [confirmAmount, setConfirmAmount] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // sponsorizohen veq qent ne strehimore
    getDogs()
      .then((list) => setDogs(list.filter((d) => d.status === "IN_SHELTER")))
      .catch((err) => setDogsError(err.message));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!dogId) return setError("Zgjidh qenin që do ta sponsorizosh.");
    const msg = validateAmount(amount, confirmAmount);
    if (msg) return setError(msg);

    setLoading(true);
    setError("");
    try {
      const result = await startSponsorshipCheckout(Number(dogId), toNumber(amount), toNumber(confirmAmount));
      const s = result.sponsorship;
      setCheckout({ id: s.id, dogName: s.dogName, amount: s.monthlyAmount, clientSecret: result.clientSecret });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (checkout) {
    return (
      <EmbeddedPayment
        title={`Sponsorizimi${checkout.dogName ? ` i ${checkout.dogName}` : ""} · ${euro(checkout.amount)} / muaj`}
        clientSecret={checkout.clientSecret}
        onCancel={() =>
          changeSponsorship(checkout.id, "cancel").then(() =>
            navigate(`/sponsorships/cancelled?sponsorshipId=${checkout.id}`)
          )
        }
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 md:p-8 shadow-sm">
      <h2 className="text-lg font-semibold text-[#6B5738]">Sponsorizo një qen</h2>
      <p className="mt-1 text-sm text-gray-500">
        Zgjidh një qen dhe shumën mujore. Tani paguhet muaji i parë; sponsorizimin mund ta pauzosh ose anulosh kurdo.
      </p>

      <div className="mt-5">
        <Field label="Qeni">
          <select value={dogId} onChange={(e) => setDogId(e.target.value)} className={inputClass}>
            <option value="">— Zgjidh qenin —</option>
            {dogs.map((dog) => (
              <option key={dog.id} value={dog.id}>
                {dog.name}
                {dog.breed ? ` · ${dog.breed}` : ""}
                {dog.shelterName ? ` · ${dog.shelterName}` : ""}
              </option>
            ))}
          </select>
        </Field>
        {dogsError && <p className="mt-1 text-sm text-red-600">{dogsError}</p>}
        {!dogsError && dogs.length === 0 && (
          <p className="mt-1 text-sm text-gray-400">Momentalisht s'ka qen në strehimore.</p>
        )}
      </div>

      <AmountInputs
        label="Shuma mujore (€)"
        amount={amount}
        confirmAmount={confirmAmount}
        onAmount={setAmount}
        onConfirm={setConfirmAmount}
      />

      <ErrorBox message={error} />
      <SubmitButton loading={loading} loadingText="Duke përgatitur pagesën...">
        Sponsorizo
      </SubmitButton>
    </form>
  );
}

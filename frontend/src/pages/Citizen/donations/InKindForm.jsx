import { useEffect, useState } from "react";
import { getDogs, submitInKindDonation } from "../../../services/donationService";
import { inputClass } from "./donationUtils";
import { ErrorBox, Field, SubmitButton, SuccessBox } from "./DonationUI";

const units = ["copë", "kg", "pako", "shishe", "kuti"];
const empty = { dogId: "", itemName: "", quantity: "", unit: "copë" };

export default function InKindForm({ onSent }) {
  const [dogs, setDogs] = useState([]);
  const [dogsError, setDogsError] = useState("");
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // ne natyre veq per qent ne gjendje kritike
    getDogs()
      .then((list) => setDogs(list.filter((d) => d.healthCondition === "CRITICAL")))
      .catch((err) => setDogsError(err.message));
  }, []);

  const set = (name) => (e) => {
    setForm({ ...form, [name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.dogId) return setError("Zgjidh qenin.");
    if (!form.itemName.trim()) return setError("Shkruaj çka dhuron.");
    if (!/^\d+$/.test(form.quantity) || Number(form.quantity) <= 0) return setError("Sasia duhet të jetë numër më i madh se 0.");

    setLoading(true);
    try {
      await submitInKindDonation({
        dogId: Number(form.dogId),
        itemName: form.itemName.trim(),
        quantity: Number(form.quantity),
        unit: form.unit,
      });
      setForm(empty);
      setSuccess("Faleminderit! Donacioni u regjistrua. Sill artikujt në strehimore, stafi do ta shënojë si të pranuar.");
      onSent?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 md:p-8 shadow-sm">
      <h2 className="text-lg font-semibold text-[#6B5738]">Dhuro në natyrë</h2>
      <p className="mt-1 text-sm text-gray-500">
        Për qentë në gjendje kritike: ilaçe, ushqim special, batanije e të ngjashme.
      </p>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Field label="Qeni">
            <select value={form.dogId} onChange={set("dogId")} className={inputClass}>
              <option value="">— Zgjidh qenin —</option>
              {dogs.map((dog) => (
                <option key={dog.id} value={dog.id}>
                  {dog.name}
                  {dog.shelterName ? ` · ${dog.shelterName}` : ""}
                </option>
              ))}
            </select>
          </Field>
          {dogsError && <p className="mt-1 text-sm text-red-600">{dogsError}</p>}
          {!dogsError && dogs.length === 0 && (
            <p className="mt-1 text-sm text-gray-400">Fatmirësisht, momentalisht s'ka qen në gjendje kritike.</p>
          )}
        </div>
        <div className="sm:col-span-2">
          <Field label="Çka dhuron">
            <input value={form.itemName} onChange={set("itemName")} placeholder="psh. antibiotik, ushqim për këlyshë" className={inputClass} />
          </Field>
        </div>
        <Field label="Sasia">
          <input type="text" inputMode="numeric" value={form.quantity} onChange={set("quantity")} placeholder="psh. 2" className={inputClass} />
        </Field>
        <Field label="Njësia">
          <select value={form.unit} onChange={set("unit")} className={inputClass}>
            {units.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </Field>
      </div>

      <ErrorBox message={error} />
      <SuccessBox message={success} />
      <SubmitButton loading={loading} loadingText="Duke u dërguar...">
        Dërgo
      </SubmitButton>
    </form>
  );
}

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getMyDonation } from "../../services/donationService";

// webhooku vonon pak ndonjeher, kontrollo disa her
const CHECK_EVERY_MS = 2000;
const MAX_CHECKS = 15;

export default function DonationSuccess() {
  const [params] = useSearchParams();
  const donationId = params.get("donationId");
  const [donation, setDonation] = useState(null);
  const [error, setError] = useState(donationId ? "" : "Mungon numri i donacionit.");
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (!donationId) return;
    let checks = 0;
    let timer;
    let stopped = false;

    const check = async () => {
      try {
        const data = await getMyDonation(donationId);
        if (stopped) return;
        setDonation(data);
        checks += 1;
        if (data.status === "PENDING") {
          if (checks < MAX_CHECKS) timer = setTimeout(check, CHECK_EVERY_MS);
          else setGaveUp(true);
        }
      } catch (err) {
        if (!stopped) setError(err.message);
      }
    };

    check();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [donationId]);

  let title = "Duke e kontrolluar pagesën...";
  let text = "Prit pak, po e konfirmojmë pagesën me Stripe.";
  let ok = false;

  if (error) {
    title = "Diçka shkoi keq";
    text = error;
  } else if (donation?.status === "COMPLETED") {
    title = "Faleminderit për donacionin!";
    text = `Donacioni prej ${Number(donation.amount).toFixed(2)} € u krye me sukses. Ndihma jote shkon direkt te qentë.`;
    ok = true;
  } else if (donation?.status === "FAILED" || donation?.status === "CANCELLED") {
    title = "Pagesa nuk u krye";
    text = "Nuk u tërhoq asnjë shumë. Mund të provosh përsëri.";
  } else if (gaveUp) {
    title = "Pagesa po përpunohet";
    text = "Konfirmimi po vonon pak. Kontrollo statusin më vonë te donacionet e tua.";
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl ${
            ok ? "bg-green-100 text-green-700" : "bg-[#F3ECDF] text-[#6B5738]"
          }`}
        >
          {ok ? "✓" : "…"}
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#6B5738]">{title}</h1>
        <p className="mt-2 text-gray-600">{text}</p>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/donacionet-publike"
            className="rounded-lg border border-[#DCC6A0] px-5 py-2.5 font-semibold text-[#6B5738] hover:bg-[#FAF7F1]"
          >
            Kthehu te donacionet
          </Link>
          <Link
            to="/Home"
            className="rounded-lg bg-[#C8AD7F] px-5 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#B89A6A]"
          >
            Ballina
          </Link>
        </div>
      </div>
    </div>
  );
}

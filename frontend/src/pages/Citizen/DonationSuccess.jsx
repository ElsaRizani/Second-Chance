import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getMyDonation, getMySponsorships } from "../../services/donationService";

// webhooku vonon pak ndonjeher, kontrollo disa her
const CHECK_EVERY_MS = 2000;
const MAX_CHECKS = 15;

// e njejta faqe per donacion (?donationId) edhe sponsorizim (?sponsorshipId)
async function loadPayment(donationId, sponsorshipId) {
  if (donationId) {
    const d = await getMyDonation(donationId);
    return { status: d.status, done: d.status === "COMPLETED", amount: d.amount };
  }
  const s = (await getMySponsorships()).find((x) => String(x.id) === sponsorshipId);
  if (!s) throw new Error("Sponsorizimi nuk u gjet.");
  return { status: s.status, done: s.status === "ACTIVE" || s.status === "PAUSED", amount: s.monthlyAmount, dogName: s.dogName };
}

export default function DonationSuccess() {
  const [params] = useSearchParams();
  const donationId = params.get("donationId");
  const sponsorshipId = params.get("sponsorshipId");
  const isSponsorship = !donationId && !!sponsorshipId;
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState(donationId || sponsorshipId ? "" : "Mungon numri i pagesës.");
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (!donationId && !sponsorshipId) return;
    let checks = 0;
    let timer;
    let stopped = false;

    const check = async () => {
      try {
        const data = await loadPayment(donationId, sponsorshipId);
        if (stopped) return;
        setPayment(data);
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
  }, [donationId, sponsorshipId]);

  let title = "Duke e kontrolluar pagesën...";
  let text = "Prit pak, po e konfirmojmë pagesën me Stripe.";
  let ok = false;
  const amount = payment ? Number(payment.amount).toFixed(2) : "";

  if (error) {
    title = "Diçka shkoi keq";
    text = error;
  } else if (payment?.done) {
    ok = true;
    title = isSponsorship ? "Faleminderit për sponsorizimin!" : "Faleminderit për donacionin!";
    text = isSponsorship
      ? `Tani je sponsor i ${payment.dogName} me ${amount} € në muaj. Muaji i parë u pagua me sukses.`
      : `Donacioni prej ${amount} € u krye me sukses. Ndihma jote shkon direkt te qentë.`;
  } else if (payment?.status === "FAILED" || payment?.status === "CANCELLED") {
    title = "Pagesa nuk u krye";
    text = "Nuk u tërhoq asnjë shumë. Mund të provosh përsëri.";
  } else if (gaveUp) {
    title = "Pagesa po përpunohet";
    text = "Konfirmimi po vonon pak. Kontrollo statusin më vonë te \"Të miat\".";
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
            to="/donacionet-publike?tab=te-miat"
            className="rounded-lg border border-[#DCC6A0] px-5 py-2.5 font-semibold text-[#6B5738] hover:bg-[#FAF7F1]"
          >
            Shiko të miat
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

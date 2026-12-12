import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { cancelDonation, changeSponsorship } from "../../services/donationService";

export default function DonationCancelled() {
  const [params] = useSearchParams();
  const donationId = params.get("donationId");
  const sponsorshipId = params.get("sponsorshipId");

  // u kthy pa pagu, anuloje qe mos me met pending
  useEffect(() => {
    if (donationId) cancelDonation(donationId).catch(() => {});
    else if (sponsorshipId) changeSponsorship(sponsorshipId, "cancel").catch(() => {});
  }, [donationId, sponsorshipId]);

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3ECDF] text-2xl text-[#6B5738]">
          ✕
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#6B5738]">Pagesa u anulua</h1>
        <p className="mt-2 text-gray-600">
          Nuk u tërhoq asnjë shumë nga llogaria jote. Mund të dhurosh kurdo që të duash.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to={sponsorshipId ? "/donacionet-publike?tab=sponsorizo" : "/donacionet-publike"}
            className="rounded-lg bg-[#C8AD7F] px-5 py-2.5 font-semibold text-[#4A3C27] hover:bg-[#B89A6A]"
          >
            Provo përsëri
          </Link>
          <Link
            to="/Home"
            className="rounded-lg border border-[#DCC6A0] px-5 py-2.5 font-semibold text-[#6B5738] hover:bg-[#FAF7F1]"
          >
            Ballina
          </Link>
        </div>
      </div>
    </div>
  );
}

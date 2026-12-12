import { useSearchParams } from "react-router-dom";
import DonateForm from "./donations/DonateForm";
import SponsorForm from "./donations/SponsorForm";
import InKindForm from "./donations/InKindForm";
import MyDonations from "./donations/MyDonations";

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

const tabs = [
  { key: "dhuro", label: "Dhuro" },
  { key: "sponsorizo", label: "Sponsorizo një qen" },
  { key: "natyre", label: "Në natyrë" },
  { key: "te-miat", label: "Të miat" },
];

export default function Donations() {
  // tabi ne url qe me mujt me kthy direkt psh ?tab=te-miat
  const [params, setParams] = useSearchParams();
  const tab = tabs.some((t) => t.key === params.get("tab")) ? params.get("tab") : "dhuro";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Donacionet</h1>
      <p className="mt-1 text-gray-500">
        Çdo donacion ndihmon një qen të marrë kujdes, strehim dhe një shans të dytë.
      </p>

      {tab !== "te-miat" && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {causes.map((cause) => (
            <div key={cause.title} className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">{cause.title}</h2>
              <p className="mt-2 text-sm text-gray-600">{cause.text}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setParams({ tab: t.key })}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              tab === t.key ? "bg-[#C8AD7F] text-[#4A3C27]" : "bg-white text-gray-600 shadow-sm hover:bg-[#F3ECDF]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "dhuro" && <DonateForm />}
      {tab === "sponsorizo" && <SponsorForm />}
      {tab === "natyre" && <InKindForm />}
      {tab === "te-miat" && <MyDonations />}
    </div>
  );
}

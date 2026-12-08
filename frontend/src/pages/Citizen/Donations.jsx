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

const amounts = ["5 €", "10 €", "25 €", "50 €"];

export default function Donations() {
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

      <div className="mt-8 rounded-2xl bg-white p-6 md:p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-[#6B5738]">Bëj një donacion</h2>
        <p className="mt-1 text-sm text-gray-500">Zgjidh shumën që dëshiron të dhurosh.</p>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {amounts.map((amount) => (
            <button
              key={amount}
              type="button"
              disabled
              className="rounded-lg border border-[#DCC6A0] py-3 font-semibold text-[#6B5738] opacity-60 cursor-not-allowed"
            >
              {amount}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled
          className="mt-6 w-full rounded-lg bg-[#C8AD7F] py-3 font-semibold text-[#4A3C27] opacity-60 cursor-not-allowed"
        >
          Dhuro
        </button>

        <p className="mt-4 text-center text-sm text-gray-400">
          Donacionet online do të jenë të disponueshme së shpejti.
        </p>
      </div>
    </div>
  );
}
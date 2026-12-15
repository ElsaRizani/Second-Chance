import { Link } from "react-router-dom";

const steps = [
  {
    title: "Raporto",
    text: "Ke parë një qen endacak? Na trego ku ndodhet, edhe pa pasur llogari.",
  },
  {
    title: "Kujdesemi",
    text: "Ekipi ynë e kap qenin me kujdes dhe e dërgon në një strehë, ku merr trajtim.",
  },
  {
    title: "Adopto",
    text: "Qentë në strehë presin një familje të re. Krijo llogari dhe jepi një shans të dytë.",
  },
];

const Home = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hyrja */}
      <section className="text-center">
        <h1 className="text-4xl font-bold text-[#6B5738]">SecondChance</h1>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
          SecondChance është një platformë për menaxhimin e qenve endacakë në Kosovë. Qytetarët
          raportojnë qentë që shohin në rrugë, stafi kujdeset për kapjen dhe strehimin e tyre, dhe
          çdo qen merr mundësinë për një shtëpi të re.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/Raporto"
            className="rounded-lg bg-[#C8AD7F] px-6 py-3 font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition"
          >
            Raporto një qen
          </Link>
          <Link
            to="/kerko-qen"
            className="rounded-lg border border-[#C8AD7F] px-6 py-3 font-semibold text-[#6B5738] hover:bg-[#FAF7F1] transition"
          >
            Shiko qentë
          </Link>
        </div>
      </section>

      {/* Si funksionon */}
      <section className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((step, i) => (
          <div key={step.title} className="rounded-2xl bg-white p-6 shadow-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3ECDF] font-bold text-[#6B5738]">
              {i + 1}
            </span>
            <h2 className="mt-4 text-lg font-semibold text-gray-900">{step.title}</h2>
            <p className="mt-2 text-sm text-gray-600">{step.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Home;
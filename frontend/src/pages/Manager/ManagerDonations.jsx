const donations = [
  { id: 1, donor: "Andian Kelmendi", amount: 25, date: "06.12.2026", message: "Për ushqimin e qenve." },
  { id: 2, donor: "Anonim", amount: 10, date: "05.12.2026", message: "" },
  { id: 3, donor: "Drita Gashi", amount: 50, date: "03.12.2026", message: "Për vaksinat." },
  { id: 4, donor: "Anonim", amount: 5, date: "01.12.2026", message: "" },
];

export default function ManagerDonations() {
  const total = donations.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Donacionet</h1>
      <p className="mt-1 text-gray-500">Donacionet e bëra nga qytetarët për strehimoren.</p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-2xl font-bold text-[#6B5738]">{total} €</p>
          <p className="mt-1 text-sm text-gray-500">Gjithsej këtë muaj</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-2xl font-bold text-[#6B5738]">{donations.length}</p>
          <p className="mt-1 text-sm text-gray-500">Numri i donacioneve</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-2xl font-bold text-[#6B5738]">{Math.round(total / donations.length)} €</p>
          <p className="mt-1 text-sm text-gray-500">Mesatarja</p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#FAF7F1] text-left text-gray-500">
            <tr>
              <th className="px-5 py-3 font-medium">Donatori</th>
              <th className="px-5 py-3 font-medium">Shuma</th>
              <th className="px-5 py-3 font-medium">Data</th>
              <th className="px-5 py-3 font-medium">Mesazhi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3ECDF]">
            {donations.map((d) => (
              <tr key={d.id}>
                <td className="px-5 py-4 font-medium text-gray-900">{d.donor}</td>
                <td className="px-5 py-4 font-semibold text-green-700">{d.amount} €</td>
                <td className="px-5 py-4 text-gray-700">{d.date}</td>
                <td className="px-5 py-4 text-gray-500">{d.message || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
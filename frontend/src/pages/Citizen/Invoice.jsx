import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMyInvoices } from "../../services/donationService";
import { euro, formatDate } from "./donations/donationUtils";
import { ErrorBox } from "./donations/DonationUI";

// kur printohet, shfaqet vetem fatura (pa navbar e butona)
const printStyle = `
@media print {
  body * { visibility: hidden; }
  #invoice, #invoice * { visibility: visible; }
  #invoice { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; }
}`;

function formatTime(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("sq-AL", { hour: "2-digit", minute: "2-digit" });
}

const methodLabel = (method) => (method?.startsWith("STRIPE") ? "Kartelë (Stripe)" : method || "—");

export default function Invoice() {
  const { paymentId } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyInvoices()
      .then((list) => {
        const found = list.find((i) => String(i.paymentId) === String(paymentId));
        if (found) setInvoice(found);
        else setError("Fatura nuk u gjet.");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [paymentId]);

  if (loading) return <p className="py-10 text-center text-gray-500">Duke u ngarkuar...</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <style>{printStyle}</style>

      <div className="mb-4 flex items-center justify-between">
        <Link to="/donacionet-publike?tab=te-miat" className="text-sm text-[#6B5738] hover:underline">
          ← Kthehu te donacionet e mia
        </Link>
        {invoice && (
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg bg-[#C8AD7F] px-4 py-2 text-sm font-medium text-white hover:bg-[#B89B6C]"
          >
            Printo / Ruaj si PDF
          </button>
        )}
      </div>

      <ErrorBox message={error} />

      {invoice && (
        <div id="invoice" className="rounded-2xl bg-white p-8 shadow-sm text-gray-800">
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-gray-200 pb-6">
            <div>
              <h1 className="text-2xl font-bold text-[#6B5738]">Second Chance</h1>
              <p className="text-sm text-gray-500">Strehimore për qentë e braktisur</p>
            </div>
            <div className="sm:text-right">
              <p className="text-lg font-semibold">FATURË</p>
              <p className="text-sm text-gray-600">Nr. {invoice.number}</p>
              <p className="text-sm text-gray-600">
                Data: {formatDate(invoice.paymentDate)} {formatTime(invoice.paymentDate)}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs uppercase tracking-wide text-gray-400">Paguar nga</p>
            <p className="font-medium">{invoice.payerName}</p>
            <p className="text-sm text-gray-600">{invoice.payerEmail}</p>
          </div>

          <table className="mt-6 w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 font-medium">Përshkrimi</th>
                <th className="py-2 text-right font-medium">Shuma</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="py-3">{invoice.description}</td>
                <td className="py-3 text-right">{euro(invoice.amount)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td className="pt-4 text-right font-semibold">Totali</td>
                <td className="pt-4 text-right text-lg font-bold">{euro(invoice.amount)}</td>
              </tr>
            </tfoot>
          </table>

          <div className="mt-8 grid gap-1 text-sm text-gray-600">
            <p>Statusi: <span className="font-medium text-green-700">E paguar</span></p>
            <p>Mënyra e pagesës: {methodLabel(invoice.paymentMethod)}</p>
            <p className="break-all">ID e transaksionit: {invoice.transactionId}</p>
          </div>

          <p className="mt-10 text-center text-sm text-[#6B5738]">Faleminderit për mbështetjen tuaj!</p>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { getCurrentUser } from "../../services/authService";
import { getAllTools, getMyShelterTools, takeTool } from "../../services/toolService";

export default function Supplies() {
  const user = getCurrentUser();

  const [tools, setTools] = useState([]); 
  const [shelterTools, setShelterTools] = useState([]); 
  const [quantities, setQuantities] = useState({}); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [takingId, setTakingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = () =>
    Promise.all([getAllTools(user.id), getMyShelterTools(user.id)]).then(([allTools, mine]) => {
      setTools([...allTools].sort((a, b) => a.type.localeCompare(b.type)));
      setShelterTools([...mine].sort((a, b) => a.type.localeCompare(b.type)));
    });

  useEffect(() => {
    if (!user) return;
    loadData()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const quantityFor = (toolId) => quantities[toolId] ?? 1;

  const handleQuantityChange = (toolId, value, max) => {
    const n = Math.max(1, Math.min(Number(value) || 1, max));
    setQuantities({ ...quantities, [toolId]: n });
  };

  const handleTake = async (tool) => {
    const qty = quantityFor(tool.id);
    setActionError("");
    setSuccess("");
    setTakingId(tool.id);
    try {
      await takeTool(user.id, tool.id, qty);
      await loadData(); // rifresko stokun dhe mjetet e strehimores nga backend-i
      setQuantities({ ...quantities, [tool.id]: 1 });
      setSuccess(`U morën ${qty} × ${tool.type} për strehimoren.`);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setTakingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#6B5738]">Mjetet</h1>
      <p className="mt-1 text-gray-500">Mjetet që ka strehimorja dhe mjetet që mund t'i marrësh nga stoku.</p>

      {loading && <p className="mt-8 text-gray-500">Duke i ngarkuar mjetet...</p>}

      {(error || actionError) && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || actionError}
        </div>
      )}

      {success && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          <svg className="h-5 w-5 shrink-0 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          {success}
        </div>
      )}

      {!loading && !error && (
        <>
         
          <section className="mt-8">
            <h2 className="text-lg font-semibold text-gray-900">Mjetet e strehimores</h2>
            <div className="mt-3 overflow-x-auto rounded-2xl bg-white shadow-sm">
              {shelterTools.length === 0 ? (
                <p className="p-8 text-center text-gray-400">Strehimorja nuk ka ende mjete.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-[#FAF7F1] text-left text-gray-500">
                    <tr>
                      <th className="px-5 py-3 font-medium">Mjeti</th>
                      <th className="px-5 py-3 font-medium">Sasia në strehimore</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3ECDF]">
                    {shelterTools.map((st) => (
                      <tr key={st.id}>
                        <td className="px-5 py-4 font-medium text-gray-900">{st.type}</td>
                        <td className="px-5 py-4 text-gray-700">{st.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>

         
          <section className="mt-10">
            <h2 className="text-lg font-semibold text-gray-900">Mjetet e disponueshme</h2>
            <p className="mt-1 text-sm text-gray-500">
              Zgjidh sasinë dhe merre mjetin. Ai shtohet menjëherë te mjetet e strehimores.
            </p>
            <div className="mt-3 overflow-x-auto rounded-2xl bg-white shadow-sm">
              {tools.length === 0 ? (
                <p className="p-8 text-center text-gray-400">Nuk ka mjete në sistem.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-[#FAF7F1] text-left text-gray-500">
                    <tr>
                      <th className="px-5 py-3 font-medium">Mjeti</th>
                      <th className="px-5 py-3 font-medium">Në stok</th>
                      <th className="px-5 py-3 font-medium">Sasia</th>
                      <th className="px-5 py-3 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3ECDF]">
                    {tools.map((tool) => {
                      const inStock = tool.quantity > 0;
                      return (
                        <tr key={tool.id}>
                          <td className="px-5 py-4 font-medium text-gray-900">{tool.type}</td>
                          <td className="px-5 py-4">
                            {inStock ? (
                              <span className="text-gray-700">{tool.quantity}</span>
                            ) : (
                              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                Pa stok
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            {inStock && (
                              <input
                                type="number"
                                min="1"
                                max={tool.quantity}
                                value={quantityFor(tool.id)}
                                onChange={(e) => handleQuantityChange(tool.id, e.target.value, tool.quantity)}
                                className="w-20 rounded-lg border border-gray-300 px-3 py-1.5 focus:outline-none focus:ring-2 focus:border-[#C8AD7F] focus:ring-[#E7D9BF]"
                              />
                            )}
                          </td>
                          <td className="px-5 py-4 text-right">
                            {inStock && (
                              <button
                                type="button"
                                onClick={() => handleTake(tool)}
                                disabled={takingId === tool.id}
                                className="whitespace-nowrap rounded-lg bg-[#C8AD7F] px-3 py-1.5 text-xs font-semibold text-[#4A3C27] hover:bg-[#D2BA8F] transition disabled:opacity-60"
                              >
                                {takingId === tool.id ? "Duke u marrë..." : "Merr këtë mjet"}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
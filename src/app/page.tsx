"use client";
import { useState } from "react";

const SCENARIOS = ["Base Case", "Optimistic", "Pessimistic", "Crisis"];
const FREQUENCIES = ["Monthly", "Weekly", "Bi-weekly", "One-time", "Quarterly", "Annual"];

export default function CashFlowForecastPage() {
  const [companyName, setCompanyName] = useState("");
  const [startingCash, setStartingCash] = useState("");
  const [forecastMonths, setForecastMonths] = useState("6");
  const [scenario, setScenario] = useState("Base Case");
  const [assumptions, setAssumptions] = useState("");
  const [dso, setDso] = useState("");
  const [dpo, setDpo] = useState("");
  const [inventoryTurnover, setInventoryTurnover] = useState("");
  const [inflows, setInflows] = useState([{ source: "", amount: "", frequency: "Monthly", notes: "" }]);
  const [outflows, setOutflows] = useState([{ category: "", amount: "", frequency: "Monthly", notes: "" }]);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const addInflow = () => setInflows([...inflows, { source: "", amount: "", frequency: "Monthly", notes: "" }]);
  const removeInflow = (i: number) => setInflows(inflows.filter((_, idx) => idx !== i));
  const updateInflow = (i: number, field: string, value: string) =>
    setInflows(inflows.map((inf, idx) => (idx === i ? { ...inf, [field]: value } : inf)));
  const addOutflow = () => setOutflows([...outflows, { category: "", amount: "", frequency: "Monthly", notes: "" }]);
  const removeOutflow = (i: number) => setOutflows(outflows.filter((_, idx) => idx !== i));
  const updateOutflow = (i: number, field: string, value: string) =>
    setOutflows(outflows.map((out, idx) => (idx === i ? { ...out, [field]: value } : out)));

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, startingCash, inflows, outflows, forecastMonths, scenario, assumptions, daysSalesOutstanding: dso, daysPayableOutstanding: dpo, inventoryTurnover }),
      });
      const data = await res.json();
      setOutput(data.output || "No output generated.");
    } catch { setOutput("Error generating forecast."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-2" style={{ color: "hsl(210deg, 70%, 55%)" }}>AI Cash Flow Forecast</h1>
          <p className="text-gray-400">Monthly cash flow projections and working capital planning</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-200 mb-3">Forecast Setup</h2>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Company Name</label>
                  <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Acme Corp" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Starting Cash ($)</label>
                  <input type="number" value={startingCash} onChange={(e) => setStartingCash(e.target.value)} placeholder="100000" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Forecast Period</label>
                  <select value={forecastMonths} onChange={(e) => setForecastMonths(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm">
                    {[3, 6, 9, 12].map((m) => <option key={m} value={m}>{m} months</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Scenario</label>
                  <select value={scenario} onChange={(e) => setScenario(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm">
                    {SCENARIOS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-2">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">DSO (days)</label>
                  <input type="number" value={dso} onChange={(e) => setDso(e.target.value)} placeholder="45" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">DPO (days)</label>
                  <input type="number" value={dpo} onChange={(e) => setDpo(e.target.value)} placeholder="30" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide">Inv. Turnover (x)</label>
                  <input type="number" value={inventoryTurnover} onChange={(e) => setInventoryTurnover(e.target.value)} placeholder="6" className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white mt-1 text-sm" />
                </div>
              </div>
              <textarea value={assumptions} onChange={(e) => setAssumptions(e.target.value)} rows={2} placeholder="Key assumptions for this forecast..." className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm resize-none" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-gray-200">Cash Inflows</h2>
                <button onClick={addInflow} className="text-xs px-3 py-1 rounded-lg text-white" style={{ backgroundColor: "hsl(210deg, 70%, 55%)" }}>+ Add Inflow</button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {inflows.map((inf, i) => (
                  <div key={i} className="bg-gray-700/50 border border-gray-600 rounded-lg p-2">
                    <div className="flex gap-2 mb-1">
                      <input value={inf.source} onChange={(e) => updateInflow(i, "source", e.target.value)} placeholder="Revenue source" className="flex-1 bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs" />
                      <input type="number" value={inf.amount} onChange={(e) => updateInflow(i, "amount", e.target.value)} placeholder="$" className="w-24 bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs" />
                      <button onClick={() => removeInflow(i)} className="text-red-400 text-xs px-1">✕</button>
                    </div>
                    <select value={inf.frequency} onChange={(e) => updateInflow(i, "frequency", e.target.value)} className="w-full bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs">
                      {FREQUENCIES.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-gray-200">Cash Outflows</h2>
                <button onClick={addOutflow} className="text-xs px-3 py-1 rounded-lg text-white" style={{ backgroundColor: "hsl(210deg, 70%, 55%)" }}>+ Add Outflow</button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {outflows.map((out, i) => (
                  <div key={i} className="bg-gray-700/50 border border-gray-600 rounded-lg p-2">
                    <div className="flex gap-2 mb-1">
                      <input value={out.category} onChange={(e) => updateOutflow(i, "category", e.target.value)} placeholder="Expense category" className="flex-1 bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs" />
                      <input type="number" value={out.amount} onChange={(e) => updateOutflow(i, "amount", e.target.value)} placeholder="$" className="w-24 bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs" />
                      <button onClick={() => removeOutflow(i)} className="text-red-400 text-xs px-1">✕</button>
                    </div>
                    <select value={out.frequency} onChange={(e) => updateOutflow(i, "frequency", e.target.value)} className="w-full bg-gray-600 border border-gray-500 rounded px-2 py-1 text-white text-xs">
                      {FREQUENCIES.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={handleGenerate} disabled={loading} className="w-full py-3 rounded-xl font-semibold text-white transition disabled:opacity-50" style={{ backgroundColor: "hsl(210deg, 70%, 55%)" }}>
              {loading ? "Forecasting..." : "Generate Cash Flow Forecast"}
            </button>
          </div>

          <div>
            {output ? (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-200">Cash Flow Forecast</h2>
                  <button onClick={() => navigator.clipboard.writeText(output)} className="text-xs px-3 py-1 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition">📋 Copy</button>
                </div>
                <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">{output}</pre>
              </div>
            ) : (
              <div className="bg-gray-800/40 border border-dashed border-gray-700 rounded-2xl p-12 flex items-center justify-center">
                <p className="text-gray-500 text-center">Your cash flow forecast will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

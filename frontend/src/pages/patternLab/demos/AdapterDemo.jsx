import { useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, Wallet, RotateCcw, ArrowRight, CheckCircle2 } from "lucide-react";
import {
  JazzCashAdapter,
  EasyPaisaAdapter,
  CardAdapter,
} from "../../../patterns/structural/adapter";
import { Button, Card } from "../../../components/ui";

export function AdapterDemo() {
  const [selectedGateway, setSelectedGateway] = useState("JazzCash");
  const [adapterOutput, setAdapterOutput] = useState(null);
  const [logs, setLogs] = useState([]);

  const handleSimulatePayment = (gateway) => {
    setSelectedGateway(gateway);
    let res;
    if (gateway === "JazzCash") {
      res = JazzCashAdapter.process(18500);
    } else if (gateway === "EasyPaisa") {
      res = EasyPaisaAdapter.process(18500);
    } else {
      res = CardAdapter.process(18500);
    }

    setAdapterOutput(res);
    setLogs([
      `1. Simulated third-party gateway callback from ${gateway}`,
      `2. Passed raw vendor JSON payload to ${gateway}Adapter.process()`,
      `3. Adapter translated disparate fields into unified HostelPayment schema`,
      `4. HostelOps Billing UI consumes clean unified object without knowing gateway quirks`,
    ]);
  };

  const handleReset = () => {
    setAdapterOutput(null);
    setLogs([]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Adapter: Payment Gateway Interface Normalization
          </h3>
          <p className="text-xs text-slate-500">
            Compare disparate raw gateway response schemas next to the clean, normalized object
            HostelOps consumes.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Gateway Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Choose Gateway:
        </span>
        {["JazzCash", "EasyPaisa", "Card"].map((gw) => (
          <Button
            key={gw}
            variant={selectedGateway === gw && adapterOutput ? "default" : "secondary"}
            onClick={() => handleSimulatePayment(gw)}
            className="text-xs"
          >
            {gw} Gateway
          </Button>
        ))}
      </div>

      {/* Side-by-Side: Raw vs Unified */}
      {adapterOutput ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {/* Raw JSON */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
                Raw Vendor Payload (Incompatible)
              </span>
              <span className="text-[10px] text-slate-400">External Bank API</span>
            </div>
            <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 text-[11px] text-rose-300 font-mono">
              {JSON.stringify(adapterOutput.raw, null, 2)}
            </pre>
          </div>

          {/* Unified JSON */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                Normalized Schema (HostelOps Standard)
              </span>
              <span className="text-[10px] text-emerald-600 font-bold">Via Adapter</span>
            </div>
            <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 text-[11px] text-emerald-300 font-mono">
              {JSON.stringify(adapterOutput.unified, null, 2)}
            </pre>
          </div>
        </motion.div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400 dark:border-white/10">
          Click any gateway button above to simulate third-party payment translation.
        </div>
      )}

      {/* Logs */}
      {logs.length > 0 && (
        <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
          <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
            Adapter Translation Pipeline:
          </p>
          {logs.map((log, i) => (
            <p key={i}>✓ {log}</p>
          ))}
        </div>
      )}
    </Card>
  );
}

export default AdapterDemo;

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw, CheckCircle, ShieldCheck, Clock } from "lucide-react";
import { createApprovalChain } from "../../../patterns/behavioral/chainOfResponsibility";
import { Button, Card } from "../../../components/ui";

const { chain, supervisor, management, committee } = createApprovalChain();

const CHAIN_LEVELS = [
  {
    id: "Supervisor",
    handler: supervisor,
    title: "1. SupervisorHandler",
    limit: "Cost ≤ Rs. 5,000",
    inputs: "One-Click Quick Approval",
  },
  {
    id: "Management",
    handler: management,
    title: "2. ManagementHandler",
    limit: "Cost ≤ Rs. 25,000",
    inputs: "Written Justification Remarks",
  },
  {
    id: "Committee",
    handler: committee,
    title: "3. CommitteeHandler",
    limit: "Cost > Rs. 25,000",
    inputs: "Formal Quote + Ref #",
  },
];

export function ChainDemo() {
  const [cost, setCost] = useState(3500);
  const [logs, setLogs] = useState([]);

  // Process the request through the chain
  const result = useMemo(() => {
    return chain.process(Number(cost), {
      remarks: "Replacement of broken washroom mixer tap",
      refNo: "CMT-2026-92",
    });
  }, [cost]);

  const handleCostChange = (newCost) => {
    setCost(newCost);
    const res = chain.process(Number(newCost), {
      remarks: "Repairs requested",
      refNo: "CMT-2026-92",
    });
    setLogs((prev) =>
      [
        `Cost adjusted to Rs. ${newCost.toLocaleString()} -> Dispatched to SupervisorHandler.process()`,
        `Supervisor check: ${supervisor.canHandle(newCost) ? "Handled (<= 5k)" : "Forwarded to next handler"}`,
        newCost > 5000
          ? `Management check: ${management.canHandle(newCost) ? "Handled (<= 25k)" : "Forwarded to CommitteeHandler"}`
          : "",
        `Terminated at ${res.level}Handler: ${res.actionTaken}`,
      ].filter(Boolean),
    );
  };

  const handleReset = () => {
    setCost(3500);
    setLogs(["Reset cost to Rs. 3,500 (Supervisor range)."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Chain of Responsibility: Statutory Expenditure Approval
          </h3>
          <p className="text-xs text-slate-500">
            Slide the repair expense cost. The request propagates along the chain until finding an
            authorized tier.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Cost Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Estimated Expenditure (PKR):
          </span>
          <b className="font-display text-base font-bold text-indigo-600 dark:text-indigo-400">
            Rs. {Number(cost).toLocaleString()}
          </b>
        </div>
        <input
          type="range"
          min="1000"
          max="50000"
          step="500"
          value={cost}
          onChange={(e) => handleCostChange(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>Rs. 1,000</span>
          <span>Rs. 5,000 (Supervisor limit)</span>
          <span>Rs. 25,000 (Management limit)</span>
          <span>Rs. 50,000</span>
        </div>
      </div>

      {/* Chain Visualizer */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CHAIN_LEVELS.map((lvl) => {
          const isHandlingThis = result.level === lvl.id;
          const isPassed =
            (lvl.id === "Supervisor" &&
              (result.level === "Management" || result.level === "Committee")) ||
            (lvl.id === "Management" && result.level === "Committee");

          return (
            <motion.div
              key={lvl.id}
              animate={{ scale: isHandlingThis ? 1.03 : 1 }}
              className={`rounded-2xl border p-4 transition-all duration-300 ${
                isHandlingThis
                  ? "border-emerald-500 bg-emerald-50 shadow-soft ring-2 ring-emerald-500/30 dark:bg-emerald-950/30 dark:border-emerald-500"
                  : isPassed
                    ? "border-indigo-200 bg-indigo-50/40 opacity-70 dark:border-white/10 dark:bg-white/5"
                    : "border-slate-200/80 bg-slate-50/50 opacity-40 dark:border-white/10 dark:bg-white/5"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-bold text-slate-900 dark:text-white">
                  {lvl.title}
                </span>
                {isHandlingThis ? (
                  <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-bold text-white">
                    HANDLING
                  </span>
                ) : isPassed ? (
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
                    Passed →
                  </span>
                ) : (
                  <Clock size={14} className="text-slate-400" />
                )}
              </div>

              <p className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lvl.limit}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Requires: <b>{lvl.inputs}</b>
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Result Callout */}
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/20 text-xs space-y-1">
        <b className="text-indigo-700 dark:text-indigo-300">Dispatched Clearance Verdict:</b>
        <p className="text-slate-700 dark:text-slate-200">{result.actionTaken}</p>
      </div>

      {/* Logs */}
      {logs.length > 0 && (
        <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
          <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
            Chain Processing Trace:
          </p>
          {logs.slice(-4).map((log, i) => (
            <p key={i}>✓ {log}</p>
          ))}
        </div>
      )}
    </Card>
  );
}

export default ChainDemo;

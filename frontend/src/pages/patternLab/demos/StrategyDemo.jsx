import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Sliders, RotateCcw, DollarSign, ArrowRight } from "lucide-react";
import {
  FlatBilling,
  PerMealBilling,
  GuestBilling,
  DiningBillingContext,
} from "../../../patterns/behavioral/strategy";
import { Button, Card } from "../../../components/ui";

const STRATEGIES = [
  { id: "flat", label: "Flat Monthly (Fixed Rs. 5,200)", instance: new FlatBilling() },
  { id: "perMeal", label: "Per-Meal Biometric (Rs. 120/meal)", instance: new PerMealBilling(120) },
  {
    id: "guest",
    label: "Guest Meal Surcharge (Base + Rs. 400/guest)",
    instance: new GuestBilling(400),
  },
];

export function StrategyDemo() {
  const [selectedStrategyId, setSelectedStrategyId] = useState("flat");
  const [metricValue, setMetricValue] = useState(30); // meals or guest vouchers
  const [logs, setLogs] = useState([
    "Configured context: context = new DiningBillingContext(new FlatBilling())",
  ]);

  const activeStrategyObj = STRATEGIES.find((s) => s.id === selectedStrategyId) || STRATEGIES[0];
  const context = useMemo(
    () => new DiningBillingContext(activeStrategyObj.instance),
    [activeStrategyObj],
  );

  const calculation = context.computeFee(metricValue);

  const handleStrategyChange = (e) => {
    const id = e.target.value;
    setSelectedStrategyId(id);
    const chosen = STRATEGIES.find((s) => s.id === id);
    setLogs((prev) => [
      ...prev,
      `Swapped strategy runtime: context.setStrategy(new ${chosen.instance.constructor.name}())`,
      `Computed fee dynamically via strategy: ${chosen.instance.constructor.name}.calculate()`,
    ]);
  };

  const handleReset = () => {
    setSelectedStrategyId("flat");
    setMetricValue(30);
    setLogs(["Reset strategy context to FlatBilling."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Strategy: Interchangeable Dining Fee Algorithms
          </h3>
          <p className="text-xs text-slate-500">
            Swap dining fee calculation strategies at runtime without altering the host billing
            calculation engine.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Strategy
        </Button>
      </div>

      {/* Strategy Selector Dropdown */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Select Active Billing Strategy:
          </label>
          <select
            value={selectedStrategyId}
            onChange={handleStrategyChange}
            className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
          >
            {STRATEGIES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Dynamic Metric Slider (Meals taken or Guest passes) */}
        {selectedStrategyId !== "flat" && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {selectedStrategyId === "perMeal"
                  ? "Meals Recorded (Biometric):"
                  : "Guest Meal Passes:"}
              </span>
              <b className="font-display text-sm text-indigo-600 dark:text-indigo-400">
                {metricValue} {selectedStrategyId === "perMeal" ? "Meals" : "Vouchers"}
              </b>
            </div>
            <input
              type="range"
              min={selectedStrategyId === "perMeal" ? "10" : "1"}
              max={selectedStrategyId === "perMeal" ? "90" : "20"}
              value={metricValue}
              onChange={(e) => setMetricValue(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        )}
      </div>

      {/* Recalculated Strategy Output Card */}
      <motion.div
        key={`${selectedStrategyId}-${metricValue}`}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-500/30 dark:bg-indigo-950/20 space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-bold text-white">
            Active Strategy: {activeStrategyObj.instance.constructor.name}
          </span>
          <span className="text-xs text-slate-500">Host: DiningBillingContext</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <span className="text-[11px] text-slate-400 uppercase tracking-wider">
              Formula Evaluation
            </span>
            <p className="mt-1 font-medium text-xs text-slate-800 dark:text-slate-200">
              {calculation.formula}
            </p>
          </div>

          <div className="sm:text-right">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider">
              Calculated Total
            </span>
            <motion.p
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400"
            >
              Rs. {calculation.total.toLocaleString()}
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* Logs */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Strategy Execution Trace:
        </p>
        {logs.slice(-5).map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default StrategyDemo;

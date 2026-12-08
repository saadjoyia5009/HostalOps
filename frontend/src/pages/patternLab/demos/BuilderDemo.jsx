import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Plus, Minus, Check, RotateCcw, Sparkles } from "lucide-react";
import { BillBuilder, BillDirector } from "../../../patterns/creational/builder";
import { Button, Card } from "../../../components/ui";

export function BuilderDemo() {
  const builder = useMemo(() => new BillBuilder(), []);
  const director = useMemo(() => new BillDirector(builder), [builder]);

  const [currentBill, setCurrentBill] = useState(() => builder.build());
  const [logs, setLogs] = useState(["Initialized new BillBuilder instance."]);

  const handleAddRent = () => {
    builder.addRent(12000, "Double A-204");
    setCurrentBill(builder.build());
    setLogs((prev) => [...prev, "Called builder.addRent(12000, 'Double A-204')"]);
  };

  const handleAddMess = () => {
    builder.addMess(5200);
    setCurrentBill(builder.build());
    setLogs((prev) => [...prev, "Called builder.addMess(5200)"]);
  };

  const handleAddFine = () => {
    builder.addFine(1500, "Unannounced Late Entry");
    setCurrentBill(builder.build());
    setLogs((prev) => [...prev, "Called builder.addFine(1500)"]);
  };

  const handleApplyDiscount = () => {
    builder.applyDiscount(2000);
    setCurrentBill(builder.build());
    setLogs((prev) => [...prev, "Called builder.applyDiscount(2000)"]);
  };

  const handleDirectorFull = () => {
    const bill = director.buildSemesterFullPackage("Hamza Ali", "FA2201");
    setCurrentBill(bill);
    setLogs([
      "Director triggered: BillDirector.buildSemesterFullPackage()",
      "Fluent chaining: .reset().addRent().addMess().applyDiscount().build()",
    ]);
  };

  const handleReset = () => {
    builder.reset();
    setCurrentBill(builder.build());
    setLogs(["Reset BillBuilder state to clean canvas."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Builder: Incremental Invoice Construction
          </h3>
          <p className="text-xs text-slate-500">
            Assemble an itemized bill step by step or apply standardized Director packages.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Builder
        </Button>
      </div>

      {/* Step Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={handleAddRent}>
          <Plus size={13} className="mr-1" /> Add Rent (12k)
        </Button>
        <Button size="sm" variant="secondary" onClick={handleAddMess}>
          <Plus size={13} className="mr-1" /> Add Dining (5.2k)
        </Button>
        <Button size="sm" variant="secondary" onClick={handleAddFine}>
          <Plus size={13} className="mr-1" /> Add Penalty (1.5k)
        </Button>
        <Button size="sm" variant="secondary" onClick={handleApplyDiscount}>
          <Minus size={13} className="mr-1" /> Apply Waiver (2k)
        </Button>
        <Button
          size="sm"
          onClick={handleDirectorFull}
          className="bg-indigo-600 text-white shadow-soft"
        >
          <Sparkles size={13} className="mr-1" /> Director: Full Semester Preset
        </Button>
      </div>

      {/* Live Bill Preview */}
      <motion.div
        layout
        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
          <div>
            <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-bold">
              {currentBill.invoiceNo}
            </span>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              {currentBill.student} ({currentBill.rollNo})
            </h4>
          </div>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-white/10 dark:text-slate-300">
            {currentBill.items.length} Item(s)
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {currentBill.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300">• {item.name}</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                Rs. {item.amount.toLocaleString()}
              </span>
            </div>
          ))}

          {currentBill.discount > 0 && (
            <div className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 border-t border-dashed border-slate-200 pt-2 dark:border-white/10">
              <span>Waiver / Scholarship Discount</span>
              <span className="font-bold">- Rs. {currentBill.discount.toLocaleString()}</span>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-bold text-slate-900 dark:text-white dark:border-white/10">
            <span>Final Invoiced Total:</span>
            <span className="text-base text-indigo-600 dark:text-indigo-400">
              Rs. {currentBill.total.toLocaleString()}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Log */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Builder Method Invocations:
        </p>
        {logs.map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default BuilderDemo;

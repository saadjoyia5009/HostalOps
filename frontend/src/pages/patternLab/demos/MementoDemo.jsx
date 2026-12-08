import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { History, Save, RotateCcw, CheckCircle, Sliders } from "lucide-react";
import { BillOriginator, BillCaretaker } from "../../../patterns/behavioral/memento";
import { Button, Card } from "../../../components/ui";

export function MementoDemo() {
  const originator = useMemo(() => new BillOriginator(), []);
  const caretaker = useMemo(() => new BillCaretaker(), []);

  // Push initial snapshot into caretaker
  useMemo(() => {
    if (caretaker.count() === 0) {
      caretaker.push(originator.save("Initial Issue (v1)"));
    }
  }, [originator, caretaker]);

  const [currentBill, setCurrentBill] = useState(() => originator.getState());
  const [discountInput, setDiscountInput] = useState(0);
  const [fineInput, setFineInput] = useState(0);
  const [sliderIndex, setSliderIndex] = useState(0);
  const [logs, setLogs] = useState([
    "Originator initialized: Captured initial snapshot v1 into Caretaker.",
  ]);

  const handleApplyCorrectionAndSave = () => {
    const newDiscount = Number(discountInput);
    const newFine = Number(fineInput);
    const newAmount = 18500 - newDiscount + newFine;

    originator.update({
      discount: newDiscount,
      fine: newFine,
      amount: newAmount,
      notes: `Updated: Discount Rs. ${newDiscount}, Penalty Rs. ${newFine}`,
    });

    const vNum = caretaker.count() + 1;
    const memento = originator.save(`Revision v${vNum}`);
    caretaker.push(memento);

    setCurrentBill(originator.getState());
    setSliderIndex(caretaker.count() - 1);
    setLogs((prev) => [
      ...prev,
      `[Save] Originator created BillMemento -> Saved Revision v${vNum} into Caretaker (Total revisions: ${caretaker.count()})`,
    ]);
  };

  const handleSliderChange = (newIndex) => {
    setSliderIndex(newIndex);
    const targetMemento = caretaker.get(newIndex);
    if (targetMemento) {
      const restored = originator.restore(targetMemento);
      setCurrentBill(restored);
      setLogs((prev) => [
        ...prev,
        `[Restore] Restored snapshot index #${newIndex}: "${targetMemento.label}" (${targetMemento.timestamp})`,
      ]);
    }
  };

  const handleReset = () => {
    originator.update({
      amount: 18500,
      discount: 0,
      fine: 0,
      notes: "Regular monthly room rent and dining plan dues",
    });
    caretaker.history = [originator.save("Initial Issue (v1)")];
    setCurrentBill(originator.getState());
    setDiscountInput(0);
    setFineInput(0);
    setSliderIndex(0);
    setLogs(["Reset memento history to initial state."]);
  };

  const allRevisions = caretaker.getAll();

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Memento: Invoice Revision Snapshots & Rollback
          </h3>
          <p className="text-xs text-slate-500">
            Edit invoice discounts or fines and commit snapshots. Slide the version bar to
            time-travel across revisions.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Editor Controls */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Apply Waiver Discount (PKR):
          </label>
          <input
            type="number"
            value={discountInput}
            onChange={(e) => setDiscountInput(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            placeholder="e.g. 2000"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Apply Late Penalty (PKR):
          </label>
          <input
            type="number"
            value={fineInput}
            onChange={(e) => setFineInput(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            placeholder="e.g. 1500"
          />
        </div>

        <div className="flex items-end">
          <Button
            onClick={handleApplyCorrectionAndSave}
            className="w-full bg-indigo-600 text-white"
          >
            <Save size={14} className="mr-1.5" /> Commit Snapshot
          </Button>
        </div>
      </div>

      {/* Version Time-Travel Slider */}
      <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <History size={14} className="text-indigo-600 dark:text-indigo-400" />
            Caretaker Snapshot Time-Travel:
          </span>
          <b className="text-indigo-600 dark:text-indigo-400">
            {allRevisions[sliderIndex]?.label || "v1"} ({sliderIndex + 1} of {allRevisions.length})
          </b>
        </div>

        <input
          type="range"
          min="0"
          max={Math.max(0, allRevisions.length - 1)}
          value={sliderIndex}
          onChange={(e) => handleSliderChange(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />

        <div className="flex justify-between text-[10px] text-slate-400">
          <span>Earliest (v1)</span>
          <span>Latest Snapshot</span>
        </div>
      </div>

      {/* Live Restored Invoice View */}
      <motion.div
        key={sliderIndex}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-500/30 dark:bg-indigo-950/20 space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
            {currentBill.invoiceNo} · {allRevisions[sliderIndex]?.label}
          </span>
          <span className="text-xs text-slate-500">{allRevisions[sliderIndex]?.timestamp}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-1">
          <div>
            <span className="text-[11px] text-slate-400">Student</span>
            <p className="font-bold text-xs text-slate-900 dark:text-white">
              {currentBill.student}
            </p>
          </div>
          <div>
            <span className="text-[11px] text-slate-400">Waiver Applied</span>
            <p className="font-bold text-xs text-emerald-600">- Rs. {currentBill.discount}</p>
          </div>
          <div>
            <span className="text-[11px] text-slate-400">Penalty Surcharge</span>
            <p className="font-bold text-xs text-rose-600">+ Rs. {currentBill.fine}</p>
          </div>
          <div>
            <span className="text-[11px] text-slate-400">Total Due</span>
            <p className="font-display font-bold text-base text-slate-900 dark:text-white">
              Rs. {currentBill.amount.toLocaleString()}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Logs */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Memento State Rollback Trace:
        </p>
        {logs.slice(-4).map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default MementoDemo;

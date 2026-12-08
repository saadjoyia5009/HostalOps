import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Bed, ArrowRight, RotateCcw, CheckCircle, ListOrdered } from "lucide-react";
import { buildHostelTree } from "../../../patterns/structural/composite";
import { VacantBedIterator } from "../../../patterns/behavioral/iterator";
import { Button, Card } from "../../../components/ui";

export function IteratorDemo() {
  const treeData = useMemo(() => buildHostelTree(), []);
  const iterator = useMemo(() => new VacantBedIterator(treeData.hostel), [treeData]);

  const [currentBed, setCurrentBed] = useState(null);
  const [hasNext, setHasNext] = useState(() => iterator.hasNext());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [logs, setLogs] = useState([
    "Instantiated VacantBedIterator(hostelTree). Discovered vacant beds across composite hierarchy.",
  ]);

  const handleNext = () => {
    const res = iterator.next();
    if (!res.done) {
      setCurrentBed(res.value);
      setHasNext(iterator.hasNext());
      setCurrentIndex(res.index);
      setLogs((prev) => [
        ...prev,
        `iterator.next() -> Yielded ${res.value.name} (Rent: Rs. ${res.value.rent.toLocaleString()}) [${res.index}/${res.total}]`,
      ]);
    } else {
      setHasNext(false);
      setLogs((prev) => [...prev, "iterator.next() -> { done: true } (Iteration finished)"]);
    }
  };

  const handleReset = () => {
    iterator.reset();
    setCurrentBed(null);
    setHasNext(iterator.hasNext());
    setCurrentIndex(0);
    setLogs(["Reset iterator back to beginning index."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Iterator: Sequential Traversal Over Vacant Hostel Beds
          </h3>
          <p className="text-xs text-slate-500">
            Click 'Next Vacant Bed' to advance the cursor. The iterator hides nested tree complexity
            from the client.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Iterator
        </Button>
      </div>

      {/* Traversal Controls */}
      <div className="flex items-center gap-3">
        <Button
          onClick={handleNext}
          disabled={!hasNext}
          className="bg-indigo-600 text-white shadow-soft"
        >
          <ArrowRight size={14} className="mr-1.5" /> Next Vacant Bed
        </Button>

        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          hasNext():{" "}
          <b className={hasNext ? "text-emerald-600" : "text-rose-600"}>{String(hasNext)}</b>
        </span>

        {currentBed && (
          <span className="text-xs text-slate-400">
            Cursor Position: <b>{currentIndex}</b> of {iterator.beds.length}
          </span>
        )}
      </div>

      {/* Bed Hierarchy Visualizer */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Hostel Beds (Iterator Targets in Sequence):
        </span>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {treeData.beds.map((b) => {
            const isTargeted = currentBed?.id === b.id;
            const isVacant = b.isVacant;

            return (
              <motion.div
                key={b.id}
                animate={{ scale: isTargeted ? 1.08 : 1 }}
                className={`flex flex-col items-center justify-between rounded-2xl border p-3.5 transition-all ${
                  isTargeted
                    ? "border-indigo-600 bg-indigo-100 ring-2 ring-indigo-500 text-indigo-950 font-bold dark:bg-indigo-900/60 dark:text-indigo-200"
                    : isVacant
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-800 dark:border-white/10 dark:bg-slate-900 dark:text-emerald-300"
                      : "border-slate-200 bg-slate-100 opacity-40 text-slate-500 dark:border-white/5 dark:bg-slate-800"
                }`}
              >
                <Bed size={20} />
                <b className="text-xs mt-1.5">{b.name}</b>
                <span className="text-[10px]">{isVacant ? "Vacant" : "Occupied"}</span>
                {isTargeted && (
                  <span className="mt-1 rounded-full bg-indigo-600 px-2 py-0.2 text-[9px] text-white">
                    CURRENT
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Logs */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Iterator Traversal Log:
        </p>
        {logs.slice(-5).map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default IteratorDemo;

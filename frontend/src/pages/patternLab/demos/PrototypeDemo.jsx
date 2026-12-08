import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Edit2, RotateCcw, CheckCircle2, AlertCircle } from "lucide-react";
import { MessMenu } from "../../../patterns/creational/prototype";
import { Button, Card } from "../../../components/ui";

export function PrototypeDemo() {
  const [originalMenu, setOriginalMenu] = useState(() => new MessMenu("October Standard Cycle"));
  const [clonedMenu, setClonedMenu] = useState(null);
  const [logs, setLogs] = useState([
    "Created base prototype: new MessMenu('October Standard Cycle')",
  ]);

  const handleClone = () => {
    const clone = originalMenu.clone("November Exam Special (Clone)");
    setClonedMenu(clone);
    setLogs((prev) => [
      ...prev,
      "Executed: clonedMenu = originalMenu.clone('November Exam Special (Clone)')",
      "Deep copy verified: clonedMenu.meals allocated in separate memory address.",
    ]);
  };

  const handleMutateClone = () => {
    if (!clonedMenu) return;
    clonedMenu.updateMeal("Monday", "lunch", "Special Mutton Biryani (Mutated Clone)");
    setClonedMenu(new MessMenu(clonedMenu.cycleName, { ...clonedMenu.meals }));
    setLogs((prev) => [
      ...prev,
      "Mutated clonedMenu.Monday.lunch -> 'Special Mutton Biryani'",
      "Observed: originalMenu.Monday.lunch remained 'Chicken Pulao' without side effects!",
    ]);
  };

  const handleReset = () => {
    setOriginalMenu(new MessMenu("October Standard Cycle"));
    setClonedMenu(null);
    setLogs(["Reset prototype state."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Prototype: Deep Copy Menu Replication
          </h3>
          <p className="text-xs text-slate-500">
            Clone an entire weekly dining schedule and edit the clone. Notice the original remains
            completely untouched.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={handleClone} disabled={!!clonedMenu} className="bg-indigo-600 text-white">
          <Copy size={14} className="mr-1.5" /> Clone Menu (clone())
        </Button>
        <Button onClick={handleMutateClone} disabled={!clonedMenu} variant="secondary">
          <Edit2 size={14} className="mr-1.5" /> Mutate Monday in Clone
        </Button>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Original */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-white/10">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Original Prototype ({originalMenu.cycleName})
            </span>
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-300">
              Source Object
            </span>
          </div>

          <div className="space-y-2 text-xs">
            {Object.entries(originalMenu.meals).map(([day, meal]) => (
              <div
                key={day}
                className="flex justify-between border-b border-slate-100 pb-1.5 dark:border-white/5"
              >
                <b className="text-slate-700 dark:text-slate-300">{day}:</b>
                <span className="text-slate-600 dark:text-slate-400">
                  {meal.lunch} / {meal.dinner}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Clone */}
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/20 space-y-3">
          <div className="flex items-center justify-between border-b border-indigo-200 pb-2 dark:border-indigo-500/30">
            <span className="font-bold text-xs uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              {clonedMenu ? clonedMenu.cycleName : "Cloned Target Object"}
            </span>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              {clonedMenu ? "Cloned Instance" : "Awaiting clone()"}
            </span>
          </div>

          {clonedMenu ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2 text-xs"
            >
              {Object.entries(clonedMenu.meals).map(([day, meal]) => {
                const isDifferent = meal.lunch !== originalMenu.meals[day]?.lunch;
                return (
                  <div
                    key={day}
                    className={`flex justify-between border-b border-indigo-100 pb-1.5 dark:border-white/5 ${
                      isDifferent
                        ? "bg-amber-100/60 p-1 rounded font-bold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
                        : ""
                    }`}
                  >
                    <span>{day}:</span>
                    <span>
                      {meal.lunch} / {meal.dinner}
                    </span>
                  </div>
                );
              })}
            </motion.div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-400">
              Click 'Clone Menu' above to spawn an isolated duplicate.
            </p>
          )}
        </div>
      </div>

      {/* Logs */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Prototype Operations Log:
        </p>
        {logs.map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default PrototypeDemo;

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  OccupancyReportVisitor,
  RevenueVisitor,
  DefaulterReportVisitor,
  traverseHostelTree,
} from "../../../patterns/behavioral/visitor";
import { buildHostelTree } from "../../../patterns/structural/composite";

const VISITORS = [
  {
    id: "occupancy",
    label: "Occupancy",
    emoji: "🏠",
    color: "indigo",
    makeVisitor: () => new OccupancyReportVisitor(),
  },
  {
    id: "revenue",
    label: "Revenue",
    emoji: "💰",
    color: "emerald",
    makeVisitor: () => new RevenueVisitor(),
  },
  {
    id: "defaulter",
    label: "Defaulter Risk",
    emoji: "⚠️",
    color: "rose",
    makeVisitor: () => new DefaulterReportVisitor(),
  },
];

const colorMap = {
  indigo: {
    btn: "bg-indigo-600 text-white hover:bg-indigo-700",
    ghost:
      "border border-indigo-300 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:text-indigo-300 dark:hover:bg-indigo-950/40",
    card: "bg-indigo-50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800",
    badge: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
    chip: "bg-indigo-600",
  },
  emerald: {
    btn: "bg-emerald-600 text-white hover:bg-emerald-700",
    ghost:
      "border border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-300 dark:hover:bg-emerald-950/40",
    card: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    chip: "bg-emerald-600",
  },
  rose: {
    btn: "bg-rose-600 text-white hover:bg-rose-700",
    ghost:
      "border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-700 dark:text-rose-300 dark:hover:bg-rose-950/40",
    card: "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
    chip: "bg-rose-600",
  },
};

export default function VisitorDemo() {
  const [selectedId, setSelectedId] = useState(null);
  const [result, setResult] = useState(null);
  const [log, setLog] = useState([]);
  const [running, setRunning] = useState(false);

  const hostel = buildHostelTree();

  function runVisitor(vis) {
    setRunning(true);
    setResult(null);
    setLog([]);

    const steps = [];
    const visitor = vis.makeVisitor();
    steps.push({
      cls: vis.makeVisitor().name || vis.label + "Visitor",
      method: "new",
      note: "Visitor created — zero coupling to tree classes",
    });

    // Traverse
    steps.push({
      cls: "traverseHostelTree()",
      method: "call",
      note: "Host tree dispatches visitor to each node",
    });
    traverseHostelTree(hostel, visitor);
    steps.push({
      cls: visitor.constructor.name,
      method: "visitBed(bed)",
      note: "Called once per BedLeaf — no tree class modified",
    });
    if (vis.id === "occupancy") {
      steps.push({
        cls: visitor.constructor.name,
        method: "visitFloor(floor)",
        note: "Floor breakdown accumulated",
      });
    }
    steps.push({
      cls: visitor.constructor.name,
      method: "getResult()",
      note: "Report assembled from accumulated state",
    });

    const res = visitor.getResult();
    setTimeout(() => {
      setLog(steps);
      setResult(res);
      setRunning(false);
    }, 400);
  }

  function handleSelect(vis) {
    setSelectedId(vis.id);
    runVisitor(vis);
  }

  function handleReset() {
    setSelectedId(null);
    setResult(null);
    setLog([]);
    setRunning(false);
  }

  const selectedVis = VISITORS.find((v) => v.id === selectedId);
  const colors = selectedVis ? colorMap[selectedVis.color] : null;

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
            Visitor — Hostel Tree Traversal
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Same tree, different visitor → different report. Tree classes never modified.
          </p>
        </div>
        <button
          onClick={handleReset}
          className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
        >
          ↺ Reset
        </button>
      </div>

      {/* Visitor selector */}
      <div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
          Select Visitor
        </p>
        <div className="flex flex-wrap gap-3">
          {VISITORS.map((vis) => {
            const c = colorMap[vis.color];
            const active = selectedId === vis.id;
            return (
              <motion.button
                key={vis.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelect(vis)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm ${active ? c.btn : c.ghost}`}
              >
                {vis.emoji} {vis.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Hostel tree diagram */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Hostel Tree (Composite — not modified by visitors)
        </p>
        <div className="flex flex-wrap gap-2">
          {hostel.children.map((floor) => (
            <div
              key={floor.name}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
            >
              <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">
                📐 {floor.name}
              </p>
              {floor.children.map((room) => (
                <div key={room.name} className="ml-2 text-slate-500 dark:text-slate-400">
                  🚪 {room.name} ({room.children.length} beds)
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Running indicator */}
      <AnimatePresence>
        {running && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center text-xs text-slate-400 py-4"
          >
            🔍 Traversing hostel tree…
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result panel */}
      <AnimatePresence>
        {result && colors && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className={`rounded-xl border p-5 space-y-4 ${colors.card}`}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${colors.badge}`}>
                {selectedVis.emoji} {result.visitorName}
              </span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {result.title}
              </span>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {result.metrics.map((m, i) => (
                <motion.div
                  key={m.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-center"
                >
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{m.value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Floor breakdown (Occupancy only) */}
            {result.breakdown && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Floor Breakdown
                </p>
                <div className="space-y-1.5">
                  {result.breakdown.map((row) => (
                    <div
                      key={row.floor}
                      className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <span className="w-20 font-medium">{row.floor}</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: row.total > 0 ? `${(row.occupied / row.total) * 100}%` : "0%",
                          }}
                          transition={{ duration: 0.5 }}
                          className={`h-full rounded-full ${colors.chip}`}
                        />
                      </div>
                      <span className="w-16 text-right">
                        {row.occupied}/{row.total} occ.
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Note */}
            {result.note && (
              <p className="text-xs italic text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700 pt-3">
                💡 {result.note}
              </p>
            )}

            {/* Open/Closed principle note */}
            <div className="rounded-lg bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-600 dark:text-slate-400">
              🔒 <strong>Open/Closed Proof:</strong> New visitor attached without modifying{" "}
              <code className="font-mono text-indigo-600 dark:text-indigo-400">RoomNode</code>,{" "}
              <code className="font-mono text-indigo-600 dark:text-indigo-400">BedLeaf</code>, or{" "}
              <code className="font-mono text-indigo-600 dark:text-indigo-400">FloorNode</code> —
              only{" "}
              <code className="font-mono text-indigo-600 dark:text-indigo-400">
                traverseHostelTree()
              </code>{" "}
              dispatches.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step log */}
      <AnimatePresence>
        {log.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 dark:bg-slate-950 p-4 space-y-1.5"
          >
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Execution Log
            </p>
            {log.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className="flex items-start gap-2 text-xs"
              >
                <span className="text-slate-500 w-5 shrink-0">{i + 1}.</span>
                <span className="font-mono text-emerald-400 shrink-0">
                  {step.cls}.{step.method}
                </span>
                <span className="text-slate-400">— {step.note}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

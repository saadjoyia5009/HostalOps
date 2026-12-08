import { useState } from "react";
import { motion } from "framer-motion";
import {
  Building,
  Bed,
  DollarSign,
  RotateCcw,
  CheckCircle,
  ChevronRight,
  Layers,
} from "lucide-react";
import { buildHostelTree } from "../../../patterns/structural/composite";
import { Button, Card } from "../../../components/ui";

export function CompositeDemo() {
  const [data, setData] = useState(() => buildHostelTree());
  const [selectedNode, setSelectedNode] = useState("hostel"); // 'hostel' | 'floor1' | 'floor2'
  const [logs, setLogs] = useState([
    "Constructed hierarchical Composite tree: Hostel -> Floors -> Rooms -> Beds",
  ]);

  const activeComponent =
    selectedNode === "hostel" ? data.hostel : selectedNode === "floor1" ? data.floor1 : data.floor2;

  const handleToggleBed = (bed) => {
    const isNowVacant = bed.toggleStatus();
    // Trigger re-render by updating state reference
    setData({ ...data });
    setLogs((prev) => [
      ...prev,
      `Toggled Bed ${bed.bedNo}: now ${isNowVacant ? "Vacant" : "Occupied"}`,
      `Composite upward aggregation recalculating: getVacantCount() = ${data.hostel.getVacantCount()}, getRevenue() = Rs. ${data.hostel.getRevenue().toLocaleString()}`,
    ]);
  };

  const handleReset = () => {
    const fresh = buildHostelTree();
    setData(fresh);
    setSelectedNode("hostel");
    setLogs(["Reset tree nodes to initial state."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Composite: Hierarchical Tree Aggregation
          </h3>
          <p className="text-xs text-slate-500">
            Click nodes to inspect upward aggregated metrics. Toggle individual bed states and watch
            the entire tree update uniformly.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Upward Metrics Display for Selected Node */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/20">
          <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            Selected Node
          </p>
          <p className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
            {activeComponent.name}
          </p>
          <p className="text-[11px] text-slate-400">
            {selectedNode === "hostel" ? "Root Composite Node" : "Branch Composite Node"}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/20">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            getVacantCount()
          </p>
          <motion.p
            key={activeComponent.getVacantCount()}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1"
          >
            {activeComponent.getVacantCount()} Vacant Beds
          </motion.p>
          <p className="text-[11px] text-slate-500">Aggregated from leaf nodes</p>
        </div>

        <div className="rounded-2xl border border-purple-200 bg-purple-50/40 p-4 dark:border-purple-500/30 dark:bg-purple-950/20">
          <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">getRevenue()</p>
          <motion.p
            key={activeComponent.getRevenue()}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="font-display text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1"
          >
            Rs. {activeComponent.getRevenue().toLocaleString()}
          </motion.p>
          <p className="text-[11px] text-slate-500">Total active occupied rent</p>
        </div>
      </div>

      {/* Tree Node Selector Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Inspect Node:
        </span>
        <Button
          size="sm"
          variant={selectedNode === "hostel" ? "default" : "secondary"}
          onClick={() => setSelectedNode("hostel")}
        >
          Root: Iqbal Residence
        </Button>
        <Button
          size="sm"
          variant={selectedNode === "floor1" ? "default" : "secondary"}
          onClick={() => setSelectedNode("floor1")}
        >
          Branch: Floor 1
        </Button>
        <Button
          size="sm"
          variant={selectedNode === "floor2" ? "default" : "secondary"}
          onClick={() => setSelectedNode("floor2")}
        >
          Branch: Floor 2
        </Button>
      </div>

      {/* Bed Leaf Nodes Grid */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Leaf Bed Components (Click to toggle Vacant / Occupied):
        </h4>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {data.beds.map((bed, idx) => (
            <button
              key={bed.id}
              onClick={() => handleToggleBed(bed)}
              className={`flex flex-col items-center justify-between rounded-2xl border p-3.5 transition-all hover:scale-105 ${
                bed.isVacant
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300"
              }`}
            >
              <Bed size={20} />
              <b className="text-xs mt-1.5">{bed.name}</b>
              <span className="text-[10px] font-bold mt-1">
                {bed.isVacant ? "Vacant" : "Occupied"}
              </span>
              <span className="text-[10px] opacity-70">Rs. {(bed.rent / 1000).toFixed(0)}k</span>
            </button>
          ))}
        </div>
      </div>

      {/* Log */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Composite Aggregation Trace:
        </p>
        {logs.slice(-5).map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default CompositeDemo;

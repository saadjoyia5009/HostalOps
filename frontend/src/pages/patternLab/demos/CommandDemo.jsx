import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Undo2, Redo2, Bed, CheckCircle2, ArrowRight } from "lucide-react";
import {
  AllotRoomCommand,
  TransferRoomCommand,
  CancelRoomCommand,
  CommandHistory,
} from "../../../patterns/behavioral/command";
import { Button, Card } from "../../../components/ui";

class MockBedGrid {
  constructor(initialBeds) {
    this.beds = { ...initialBeds };
  }
  getBed(id) {
    return this.beds[id];
  }
  updateBed(id, updates) {
    this.beds[id] = { ...this.beds[id], ...updates };
  }
}

const INITIAL_BEDS = {
  101: { id: 101, roomNo: "101", status: "Vacant", occupant: null },
  102: { id: 102, roomNo: "102", status: "Vacant", occupant: null },
  103: { id: 103, roomNo: "103", status: "Occupied", occupant: "Hamza Ali" },
  104: { id: 104, roomNo: "104", status: "Vacant", occupant: null },
};

export function CommandDemo() {
  const history = useMemo(() => new CommandHistory(), []);
  const [bedGrid, setBedGrid] = useState(() => new MockBedGrid(INITIAL_BEDS));
  const [tick, setTick] = useState(0); // force update
  const [logs, setLogs] = useState(["Initialized CommandHistory stack and Room Bed Grid."]);

  const refreshState = () => setTick((t) => t + 1);

  const handleAllot = (bedId, student) => {
    const cmd = new AllotRoomCommand(bedGrid, bedId, student);
    const result = history.executeCommand(cmd);
    refreshState();
    setLogs((prev) => [...prev, `[Execute] ${cmd.name}: ${result}`]);
  };

  const handleTransfer = (fromId, toId) => {
    const cmd = new TransferRoomCommand(bedGrid, fromId, toId);
    const result = history.executeCommand(cmd);
    refreshState();
    setLogs((prev) => [...prev, `[Execute] ${cmd.name}: ${result}`]);
  };

  const handleCancel = (bedId) => {
    const cmd = new CancelRoomCommand(bedGrid, bedId);
    const result = history.executeCommand(cmd);
    refreshState();
    setLogs((prev) => [...prev, `[Execute] ${cmd.name}: ${result}`]);
  };

  const handleUndo = () => {
    const result = history.undo();
    if (result) {
      refreshState();
      setLogs((prev) => [...prev, `[UNDO] ${result}`]);
    }
  };

  const handleRedo = () => {
    const result = history.redo();
    if (result) {
      refreshState();
      setLogs((prev) => [...prev, `[REDO] ${result}`]);
    }
  };

  const handleReset = () => {
    setBedGrid(new MockBedGrid(INITIAL_BEDS));
    history.undoStack = [];
    history.redoStack = [];
    refreshState();
    setLogs(["Reset command history and bed grid."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Command: Reversible Allotment with Multi-Level Undo/Redo
          </h3>
          <p className="text-xs text-slate-500">
            Execute allotment or transfer commands on the bed grid below, then test reversible Undo
            and Redo operations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleUndo} disabled={!history.canUndo()}>
            <Undo2 size={14} className="mr-1" /> Undo ({history.undoStack.length})
          </Button>
          <Button variant="secondary" size="sm" onClick={handleRedo} disabled={!history.canRedo()}>
            <Redo2 size={14} className="mr-1" /> Redo ({history.redoStack.length})
          </Button>
          <Button variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw size={14} />
          </Button>
        </div>
      </div>

      {/* Bed Grid Display */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Live Bed Grid (Target Receiver):
        </span>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[101, 102, 103, 104].map((id) => {
            const b = bedGrid.getBed(id);
            const isOcc = b.status === "Occupied";
            return (
              <motion.div
                key={id}
                layout
                className={`rounded-2xl border p-4 text-center transition-all ${
                  isOcc
                    ? "border-indigo-300 bg-indigo-50 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-200"
                    : "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200"
                }`}
              >
                <Bed size={22} className="mx-auto" />
                <b className="mt-1 block text-sm">Bed {b.roomNo}</b>
                <span className="text-[11px] font-semibold">{b.status}</span>
                <p className="text-[11px] mt-1 text-slate-500 dark:text-slate-400">
                  {b.occupant ? b.occupant : "No resident"}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Command Triggers */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Instantiate & Execute Command:
        </span>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => handleAllot(101, "Ayesha Khan")}
            disabled={bedGrid.getBed(101).status === "Occupied"}
          >
            Allot Bed 101 (Ayesha)
          </Button>
          <Button
            size="sm"
            onClick={() => handleAllot(102, "Sara Ahmed")}
            disabled={bedGrid.getBed(102).status === "Occupied"}
          >
            Allot Bed 102 (Sara)
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleTransfer(103, 104)}
            disabled={
              bedGrid.getBed(103).status !== "Occupied" || bedGrid.getBed(104).status === "Occupied"
            }
          >
            Transfer Hamza (103 -&gt; 104)
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleCancel(103)}
            disabled={bedGrid.getBed(103).status !== "Occupied"}
          >
            Cancel Bed 103 Booking
          </Button>
        </div>
      </div>

      {/* Visualized Undo/Redo Stacks */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-slate-900 space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Undo Stack ({history.undoStack.length} Commands):
          </span>
          <div className="space-y-1 max-h-28 overflow-y-auto">
            {history.undoStack.map((c, i) => (
              <div key={i} className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                #{i + 1}: {c.name}
              </div>
            ))}
            {history.undoStack.length === 0 && (
              <p className="text-[11px] text-slate-400">Empty undo stack</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-slate-900 space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Redo Stack ({history.redoStack.length} Commands):
          </span>
          <div className="space-y-1 max-h-28 overflow-y-auto">
            {history.redoStack.map((c, i) => (
              <div key={i} className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                #{i + 1}: {c.name}
              </div>
            ))}
            {history.redoStack.length === 0 && (
              <p className="text-[11px] text-slate-400">Empty redo stack</p>
            )}
          </div>
        </div>
      </div>

      {/* Logs */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Command Execution Log:
        </p>
        {logs.slice(-5).map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default CommandDemo;

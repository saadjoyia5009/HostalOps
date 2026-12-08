import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, CheckCircle, RotateCcw, AlertTriangle, ArrowRight } from "lucide-react";
import { RoomContext, IllegalTransitionError } from "../../../patterns/behavioral/roomState";
import { Button, Card } from "../../../components/ui";

const ALL_STATES = [
  {
    id: "Vacant",
    label: "Vacant",
    color: "emerald",
    desc: "Ready for booking or instant allotment",
  },
  {
    id: "Booked",
    label: "Booked",
    color: "purple",
    desc: "Reserved by incoming student applicant",
  },
  { id: "Occupied", label: "Occupied", color: "indigo", desc: "Student resident actively boarded" },
  {
    id: "Maintenance",
    label: "Maintenance",
    color: "amber",
    desc: "Undergoing plumbing/electrical repair",
  },
];

export function StateDemo() {
  const [room, setRoom] = useState(() => new RoomContext("Room A-204"));
  const [errorMessage, setErrorMessage] = useState(null);
  const [currentState, setCurrentState] = useState(() => room.getStateName());
  const [logs, setLogs] = useState(["Initial state established: Room A-204 is Vacant."]);

  const handleAction = (actionName) => {
    setErrorMessage(null);
    try {
      if (actionName === "book") room.book();
      else if (actionName === "occupy") room.occupy();
      else if (actionName === "startMaintenance") room.startMaintenance();
      else if (actionName === "vacate") room.vacate();

      const newState = room.getStateName();
      setCurrentState(newState);
      setLogs((prev) => [
        ...prev,
        `✓ Executed room.${actionName}() -> Transitioned to '${newState}' State.`,
      ]);
    } catch (err) {
      if (err instanceof IllegalTransitionError) {
        setErrorMessage(err.message);
        setLogs((prev) => [...prev, `✗ REJECTED: IllegalTransitionError -> ${err.message}`]);
      }
    }
  };

  const handleReset = () => {
    const newRoom = new RoomContext("Room A-204");
    setRoom(newRoom);
    setCurrentState("Vacant");
    setErrorMessage(null);
    setLogs(["Reset room context to initial Vacant state."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            State: Permissible Lifecycle Transitions
          </h3>
          <p className="text-xs text-slate-500">
            Trigger room transitions. Notice how illegal state changes (e.g. Occupied directly to
            Booked) throw an IllegalTransitionError.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset State
        </Button>
      </div>

      {/* Animated State Diagram */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ALL_STATES.map((s) => {
          const isCurrent = currentState === s.id;
          return (
            <motion.div
              key={s.id}
              animate={{ scale: isCurrent ? 1.03 : 1 }}
              className={`relative rounded-2xl border p-4 transition-all duration-300 ${
                isCurrent
                  ? "border-indigo-600 bg-indigo-50 shadow-soft ring-2 ring-indigo-500/30 dark:bg-indigo-950/40 dark:border-indigo-500"
                  : "border-slate-200/80 bg-slate-50/50 dark:border-white/10 dark:bg-slate-900/40 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {s.label}
                </span>
                {isCurrent && (
                  <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-600 animate-ping" />
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{s.desc}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Transition Action Buttons */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Trigger Room Transition Method:
        </span>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => handleAction("book")}>
            room.book()
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleAction("occupy")}>
            room.occupy()
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleAction("startMaintenance")}>
            room.startMaintenance()
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleAction("vacate")}>
            room.vacate()
          </Button>
        </div>
      </div>

      {/* Animated Error Banner on Illegal Transition */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <ShieldAlert size={20} className="text-rose-600 flex-shrink-0" />
            <div className="text-xs">
              <b className="block">IllegalTransitionError Thrown!</b>
              <span>{errorMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Logs */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          State Machine Execution Trace:
        </p>
        {logs.slice(-5).map((log, i) => (
          <p key={i}>{log}</p>
        ))}
      </div>
    </Card>
  );
}

export default StateDemo;

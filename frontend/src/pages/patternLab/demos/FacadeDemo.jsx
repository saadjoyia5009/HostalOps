import { useState } from "react";
import { motion } from "framer-motion";
import {
  Layers,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { AllotmentFacade } from "../../../patterns/structural/facade";
import { Button, Card } from "../../../components/ui";

const facade = new AllotmentFacade();

export function FacadeDemo() {
  const [useFacade, setUseFacade] = useState(true);
  const [executionLogs, setExecutionLogs] = useState([]);
  const [running, setRunning] = useState(false);

  const handleAllot = () => {
    setRunning(true);
    setExecutionLogs([]);

    if (useFacade) {
      // Clean single client call
      const result = facade.allotRoom("Ayesha Khan", "FA2200", "A-204", 12000);
      setTimeout(() => {
        setExecutionLogs(result.logs);
        setRunning(false);
      }, 400);
    } else {
      // Manual coordination of 5 separate subsystems
      const manualLogs = [
        {
          step: "Client -> RoomSubsystem",
          action: "Client manually imported RoomSubsystem and locked bed in Room A-204",
        },
        {
          step: "Client -> StudentSubsystem",
          action: "Client manually instantiated StudentSubsystem to bind Ayesha Khan",
        },
        {
          step: "Client -> BillingSubsystem",
          action: "Client manually calculated tax and generated deposit bill",
        },
        {
          step: "Client -> NotificationSubsystem",
          action: "Client manually formatted SMS template and triggered dispatch",
        },
        {
          step: "Client -> AuditSubsystem",
          action: "Client manually recorded administrative audit record",
        },
      ];
      setTimeout(() => {
        setExecutionLogs(manualLogs);
        setRunning(false);
      }, 400);
    }
  };

  const handleReset = () => {
    setExecutionLogs([]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Facade: Subsystem Orchestration
          </h3>
          <p className="text-xs text-slate-500">
            Compare a single cohesive AllotmentFacade call versus a client manually juggling 5
            separate subsystem dependencies.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-50 p-3 dark:bg-white/5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Orchestration Mode:
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              useFacade
                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
            }`}
          >
            {useFacade ? "WITH Facade (1 Clean Call)" : "WITHOUT Facade (5 Manual Subsystems)"}
          </span>
        </div>

        <button
          onClick={() => {
            setUseFacade(!useFacade);
            setExecutionLogs([]);
          }}
          className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          {useFacade ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
          <span>Toggle Architecture</span>
        </button>
      </div>

      {/* Action Button */}
      <div>
        <Button
          onClick={handleAllot}
          disabled={running}
          className="bg-indigo-600 text-white shadow-soft"
        >
          {useFacade ? "AllotmentFacade.allotRoom()" : "Execute 5 Manual Subsystems"}
        </Button>
      </div>

      {/* Execution Sequence Trace */}
      {executionLogs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-slate-900 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {useFacade
                ? "AllotmentFacade Atomic Execution Pipeline:"
                : "Client High-Coupling Direct Invocations:"}
            </h4>

            <div className="space-y-2">
              {executionLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 text-xs rounded-xl bg-slate-50 p-2.5 dark:bg-white/5"
                >
                  <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <b className="text-indigo-600 dark:text-indigo-400">{log.step}:</b>{" "}
                    <span className="text-slate-700 dark:text-slate-300">{log.action}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Log */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Architectural Impact:
        </p>
        <p>
          {useFacade
            ? "✓ Client calls AllotmentFacade.allotRoom() -> 1 Dependency instead of 5"
            : "⚠ Client directly imports RoomSubsystem, StudentSubsystem, BillingSubsystem, NotificationSubsystem, AuditSubsystem -> High coupling"}
        </p>
      </div>
    </Card>
  );
}

export default FacadeDemo;

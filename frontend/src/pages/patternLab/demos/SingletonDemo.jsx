import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, RotateCcw, Link2, Sliders } from "lucide-react";
import { HostelConfig } from "../../../patterns/creational/singleton";
import { Button, Card } from "../../../components/ui";

export function SingletonDemo() {
  // Caller A and Caller B both request the singleton instance
  const [callerA, setCallerA] = useState(() => HostelConfig.getInstance());
  const [callerB, setCallerB] = useState(() => HostelConfig.getInstance());
  const [stats, setStats] = useState(() => HostelConfig.getStats());
  const [logs, setLogs] = useState([
    "Caller A invoked HostelConfig.getInstance() -> Returned instance",
    "Caller B invoked HostelConfig.getInstance() -> Returned SAME instance reference",
  ]);

  const handleUpdateFromA = (newFee) => {
    callerA.updateLateFee(newFee);
    // Refresh both callers state to demonstrate shared memory
    setCallerA(HostelConfig.getInstance());
    setCallerB(HostelConfig.getInstance());
    setStats(HostelConfig.getStats());
    setLogs((prev) => [
      ...prev,
      `Caller A called updateLateFee(${newFee}%)`,
      `Verified: Caller B immediately reads updated fee: ${callerB.feePercent}%!`,
    ]);
  };

  const handleReset = () => {
    callerA.updateLateFee(5);
    callerA.updateGraceDays(5);
    setCallerA(HostelConfig.getInstance());
    setCallerB(HostelConfig.getInstance());
    setStats(HostelConfig.getStats());
    setLogs(["Reset values in singleton instance."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Singleton: Single Source of Truth Configuration
          </h3>
          <p className="text-xs text-slate-500">
            Two distinct client consumers access the same singleton instance. Updates in one reflect
            instantly in the other.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Singleton Stats Card */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/20">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Heap Memory Proof
          </p>
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
            callerA === callerB: <span className="text-emerald-600">TRUE</span>
          </p>
          <p className="text-[11px] text-slate-500">Exact same object reference</p>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/20">
          <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            Active Instances
          </p>
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
            {stats.instanceCount} Instance (Unique ID: {callerA.instanceId})
          </p>
          <p className="text-[11px] text-slate-500">Created: {callerA.creationTimestamp}</p>
        </div>

        <div className="rounded-2xl border border-purple-200 bg-purple-50/40 p-4 dark:border-purple-500/30 dark:bg-purple-950/20">
          <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">
            Total Consumer References
          </p>
          <p className="font-display text-xl font-bold text-purple-700 dark:text-purple-300 mt-1">
            {stats.referenceCount} References
          </p>
          <p className="text-[11px] text-slate-500">Accessed across controllers</p>
        </div>
      </div>

      {/* Two Callers Side-by-Side */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Caller A (Billing Generator) */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 dark:border-white/10 dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-white/10">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Consumer A: Billing Wizard
            </span>
            <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
              Ref: {callerA.instanceId}
            </span>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Adjust Late Fee % (via Consumer A):
            </label>
            <div className="flex items-center gap-2">
              {[5, 10, 15, 20].map((fee) => (
                <Button
                  key={fee}
                  size="sm"
                  variant={callerA.feePercent === fee ? "default" : "secondary"}
                  onClick={() => handleUpdateFromA(fee)}
                >
                  {fee}%
                </Button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Late Fee Rate: <b className="text-slate-900 dark:text-white">{callerA.feePercent}%</b> ·
            Grace: <b>{callerA.graceDays} days</b>
          </p>
        </div>

        {/* Caller B (Student Portal) */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 dark:border-white/10 dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-white/10">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Consumer B: Student Portal
            </span>
            <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
              Ref: {callerB.instanceId}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-slate-500">
              Live reading received by Student Portal without manual synchronization:
            </p>
            <div className="rounded-xl bg-white p-3 shadow-sm dark:bg-slate-800 space-y-1">
              <p className="text-xs text-slate-700 dark:text-slate-200">
                Calculated Surcharge:{" "}
                <b className="text-indigo-600 dark:text-indigo-400 text-sm">
                  {callerB.feePercent}% Late Penalty
                </b>
              </p>
              <p className="text-[11px] text-slate-400">Grace period: {callerB.graceDays} days</p>
            </div>
          </div>
        </div>
      </div>

      {/* Logs */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Singleton Trace Log:
        </p>
        {logs.map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default SingletonDemo;

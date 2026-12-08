import { useState } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { MonthlyBillingRun, SemesterBillingRun } from "../../../patterns/behavioral/templateMethod";
import { Button, Card } from "../../../components/ui";

export function TemplateMethodDemo() {
  const [pipelineType, setPipelineType] = useState("monthly");
  const [executedSteps, setExecutedSteps] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState(["Configured Template Method pipeline: runBillingPipeline()"]);

  const handleRunPipeline = async () => {
    setIsRunning(true);
    setExecutedSteps([]);

    const runner = pipelineType === "monthly" ? new MonthlyBillingRun() : new SemesterBillingRun();

    const steps = await runner.runBillingPipeline();
    // Simulate animated step progression
    for (let i = 0; i < steps.length; i++) {
      await new Promise((r) => setTimeout(r, 220));
      setExecutedSteps((prev) => [...prev, steps[i]]);
    }

    setIsRunning(false);
    setLogs((prev) => [
      ...prev,
      `Executed ${runner.name}.runBillingPipeline() [5/5 steps finished]`,
      `Invariant template method governed workflow order; Steps 2, 3, 5 executed subclass hooks.`,
    ]);
  };

  const handleReset = () => {
    setExecutedSteps([]);
    setIsRunning(false);
    setLogs(["Reset billing pipeline."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Template Method: Invariant 5-Step Pipeline with Subclass Hooks
          </h3>
          <p className="text-xs text-slate-500">
            Switch between Monthly and Semester billing. The 5-step pipeline order never changes,
            but specific hook steps execute specialized logic.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Pipeline
        </Button>
      </div>

      {/* Pipeline Variant Switcher */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Select Pipeline:
        </span>
        <Button
          size="sm"
          variant={pipelineType === "monthly" ? "default" : "secondary"}
          onClick={() => {
            setPipelineType("monthly");
            setExecutedSteps([]);
          }}
        >
          MonthlyBillingRun
        </Button>
        <Button
          size="sm"
          variant={pipelineType === "semester" ? "default" : "secondary"}
          onClick={() => {
            setPipelineType("semester");
            setExecutedSteps([]);
          }}
        >
          SemesterBillingRun
        </Button>

        <Button
          onClick={handleRunPipeline}
          disabled={isRunning}
          className="ml-auto bg-indigo-600 text-white shadow-soft"
        >
          <Play size={14} className="mr-1.5" /> Execute Invariant Template Pipeline
        </Button>
      </div>

      {/* 5-Step Visual Pipeline */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Template Method Execution Sequence (5 Invariant Steps):
        </h4>

        <div className="space-y-2.5">
          {[
            {
              num: 1,
              name: "Step 1: collectOccupants()",
              isHook: false,
              desc: "Collects active resident rosters (Base Invariant)",
            },
            {
              num: 2,
              name: "Step 2: computeBaseFee() [HOOK]",
              isHook: true,
              desc: "Computes base rent fees (Overridden by Subclass)",
            },
            {
              num: 3,
              name: "Step 3: applyFines() [HOOK]",
              isHook: true,
              desc: "Evaluates penalty surcharges (Overridden by Subclass)",
            },
            {
              num: 4,
              name: "Step 4: saveInvoices()",
              isHook: false,
              desc: "Commits invoices to ledger (Base Invariant)",
            },
            {
              num: 5,
              name: "Step 5: notifyResidents() [HOOK]",
              isHook: true,
              desc: "Dispatches notifications (Overridden by Subclass)",
            },
          ].map((stepDef) => {
            const stepResult = executedSteps.find((s) => s.step === stepDef.num);
            const isCompleted = !!stepResult;

            return (
              <motion.div
                key={stepDef.num}
                layout
                className={`flex items-start justify-between rounded-2xl border p-3.5 transition-all ${
                  isCompleted
                    ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-700/50 dark:bg-emerald-950/20"
                    : "border-slate-200 bg-slate-50/50 opacity-50 dark:border-white/10 dark:bg-slate-900/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      isCompleted ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-700"
                    }`}
                  >
                    {isCompleted ? "✓" : stepDef.num}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <b className="text-xs text-slate-900 dark:text-white">{stepDef.name}</b>
                      {stepDef.isHook && (
                        <span className="rounded-md bg-indigo-100 px-1.5 py-0.2 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                          OVERRIDDEN HOOK
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {isCompleted ? stepResult.desc : stepDef.desc}
                    </p>
                  </div>
                </div>

                {isCompleted && stepResult.tag && (
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    {stepResult.tag}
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
          Template Pipeline Trace:
        </p>
        {logs.slice(-4).map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default TemplateMethodDemo;

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Utensils,
  PlusCircle,
  Eye,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card } from "../../../components/ui";
import { useBills } from "../../../store";
import { billingService } from "../../../services/billingService";

export function Generate() {
  const navigate = useNavigate();
  const { generateBatchBills } = useBills();

  const [step, setStep] = useState(1);
  const [month, setMonth] = useState("2026-11");
  const [strategy, setStrategy] = useState("room-and-mess");
  const [eligibleStudents, setEligibleStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationLogs, setGenerationLogs] = useState([]);

  useEffect(() => {
    let active = true;
    setStudentsLoading(true);
    setStudentsError("");
    billingService
      .getEligibleStudents(strategy, month)
      .then((students) => {
        if (!active) return;
        setEligibleStudents(students);
        setSelectedStudentIds(students.map((student) => student._id));
      })
      .catch((error) => {
        if (!active) return;
        setEligibleStudents([]);
        setSelectedStudentIds([]);
        setStudentsError(error?.response?.data?.message || "Unable to load eligible students.");
      })
      .finally(() => active && setStudentsLoading(false));
    return () => {
      active = false;
    };
  }, [strategy, month]);

  const selectedStudents = eligibleStudents.filter((student) => selectedStudentIds.includes(student._id));
  const toggleStudent = (studentId) => {
    setSelectedStudentIds((current) =>
      current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId],
    );
  };

  const previewItems = selectedStudents.map((s) => {
    let baseRent = Number(s.roomRent) || 0;
    let mess = strategy === "room-and-mess" ? Number(s.messMonthlyFee) || 0 : 0;
    let guestMeals = strategy === "room-and-mess" ? Number(s.guestMealTotal) || 0 : 0;
    return {
      name: s.name,
      rollNo: s.rollNo,
      baseRent,
      mess,
      guestMeals,
      total: baseRent + mess + guestMeals,
    };
  });
  const previewTotal = previewItems.reduce((sum, item) => sum + item.total, 0);

  const handleStartGeneration = async () => {
    if (!selectedStudentIds.length) {
      toast.error("Select at least one eligible student.");
      return;
    }
    setIsGenerating(true);
    setGenerationLogs([]);

    const steps = [
      "1. Loading resident roster & active allotments...",
      `2. Applying ${strategy === "room-and-mess" ? "Room + Mess" : "Room Only"} billing category...`,
      "3. Adding approved, unbilled guest meal charges...",
      "4. Creating invoice records in financial ledger...",
      "5. Publishing fee arrival notifications to students...",
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise((r) => setTimeout(r, 600));
      setGenerationLogs((prev) => [...prev, steps[i]]);
    }

    try {
      const created = await generateBatchBills({
        month,
        billingCategory: strategy,
        studentIds: selectedStudentIds,
      });
      toast.success(`Successfully generated ${created.length} bills for ${month} cycle!`);
      setStep(5);
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to generate bills.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <header className="rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-7 text-white shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Batch Invoice Pipeline
              </span>
            </div>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Automated Bill Generation Wizard
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-indigo-100">
              Database-calculated monthly invoices for room rent, selected mess plans, and approved guest meals.
            </p>
          </div>
          <Link to="/admin/billing">
            <Button
              variant="secondary"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              Back to Billing
            </Button>
          </Link>
        </div>
      </header>

      {/* Stepper Progress */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-[#111832]">
        {["1. Period", "2. Billing Category", "3. Preview & Run"].map((label, idx) => {
          const num = idx + 1;
          const isActive = step === num;
          const isDone = step > num;
          return (
            <div key={label} className="flex items-center gap-2">
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-glow"
                    : isDone
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 text-slate-400 dark:bg-white/10"
                }`}
              >
                {isDone ? "✓" : num}
              </span>
              <span
                className={`text-xs font-semibold ${
                  isActive
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Wizard Step 1: Billing Period (Template Method) */}
      {step === 1 && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Step 1: Select Billing Cycle (Template Method)
            </h3>
            <p className="text-xs text-slate-500">
              Monthly invoices are generated for the selected calendar month.
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-500/30 dark:bg-indigo-950/20">
            <Calendar className="text-indigo-600" />
            <h4 className="mt-2 font-bold text-slate-900 dark:text-white">Monthly Invoice Cycle</h4>
            <p className="mt-1 text-xs text-slate-500">
              Standard recurring monthly bill for room rent and the selected billing category.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
              Billing Month
            </label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full max-w-xs rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
            >
              {[
                ["2026-11", "November 2026"],
                ["2026-12", "December 2026"],
                ["2027-01", "January 2027"],
                ["2027-02", "February 2027"],
              ].map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-white/10">
            <Button onClick={() => setStep(2)}>
              Next: Billing Category <ArrowRight size={15} className="ml-1" />
            </Button>
          </div>
        </Card>
      )}

      {/* Wizard Step 2: Dining Plan */}
      {step === 2 && (
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Step 2: Choose Mess Billing Plan
              </h3>
              <p className="text-xs text-slate-500">
              Choose whether this monthly invoice includes the standard mess charge.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {
                id: "room-and-mess",
                title: "Room + Mess",
                desc: "Uses every selected student's active monthly mess plan fee.",
                icon: Utensils,
              },
              {
                id: "room-only",
                title: "Room Only",
                desc: "Uses each selected student's allocated room rent only.",
                icon: Utensils,
              },
            ].map((st) => {
              const selected = strategy === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => setStrategy(st.id)}
                  className={`relative rounded-2xl border p-5 text-left transition ${
                    selected
                      ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20 dark:bg-indigo-950/20"
                      : "border-slate-200 hover:border-indigo-300 dark:border-white/10"
                  }`}
                >
                  <AnimatePresence>
                    {selected && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-4 top-4 text-indigo-600 dark:text-indigo-400"
                      >
                        <CheckCircle2 size={18} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <st.icon className="text-indigo-600" />
                  <h4 className="mt-2 font-bold text-slate-900 dark:text-white">{st.title}</h4>
                  <p className="mt-1 text-xs text-slate-500">{st.desc}</p>
                </button>
              );
            })}
          </div>

          <section className="rounded-2xl border border-slate-200/80 p-4 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Eligible students</h4>
                <p className="text-xs text-slate-500">
                  {strategy === "room-and-mess"
                    ? "Allocated, active students with an active mess subscription."
                    : "Allocated, active students without an active mess subscription."}
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={eligibleStudents.length > 0 && selectedStudentIds.length === eligibleStudents.length}
                  onChange={(event) =>
                    setSelectedStudentIds(event.target.checked ? eligibleStudents.map((student) => student._id) : [])
                  }
                  disabled={studentsLoading || Boolean(studentsError) || !eligibleStudents.length}
                />
                Select all filtered ({eligibleStudents.length})
              </label>
            </div>
            <div className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
              {studentsLoading && <p className="text-sm text-slate-500">Refreshing eligible students…</p>}
              {studentsError && <p className="text-sm text-rose-600">{studentsError}</p>}
              {!studentsLoading && !studentsError && !eligibleStudents.length && (
                <p className="text-sm text-slate-500">No students match this billing category.</p>
              )}
              {eligibleStudents.map((student) => {
                const checked = selectedStudentIds.includes(student._id);
                return (
                  <label
                    key={student._id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                      checked
                        ? "bg-indigo-50/70 ring-1 ring-indigo-300 dark:bg-indigo-950/30 dark:ring-indigo-500/40"
                        : "bg-slate-50 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 text-[11px] font-bold text-white">
                        {(student.name || "S")[0]}
                      </span>
                      <span>
                        <span className="font-semibold text-slate-900 dark:text-white">{student.name}</span>
                        <span className="ml-2 text-xs text-slate-500">{student.rollNo || "No roll no."} · Room {student.roomNo}</span>
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStudent(student._id)}
                    />
                  </label>
                );
              })}
            </div>
          </section>

          <div className="flex justify-between pt-4 border-t border-slate-100 dark:border-white/10">
            <Button variant="secondary" onClick={() => setStep(1)}>
              <ArrowLeft size={15} className="mr-1" /> Previous
            </Button>
            <Button onClick={() => setStep(3)} disabled={studentsLoading || Boolean(studentsError) || !selectedStudentIds.length}>
              Next: Preview <ArrowRight size={15} className="ml-1" />
            </Button>
          </div>
        </Card>
      )}

      {/* Wizard Step 3: Preview & Execute */}
      {step === 3 && (
        <Card className="p-6 space-y-6">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Step 3: Live Invoice Calculation Preview
            </h3>
            <p className="text-xs text-slate-500">
              Sample breakdown for {selectedStudentIds.length} selected eligible student{selectedStudentIds.length === 1 ? "" : "s"}.
            </p>
          </div>

          {/* Preview Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-slate-50 p-2 text-slate-500 dark:bg-white/5">
                <tr>
                  <th className="p-3">Resident</th>
                  <th className="p-3">Roll No</th>
                  <th className="p-3">Base Rent</th>
                  <th className="p-3">Mess</th>
                  <th className="p-3">Guest Meals</th>
                  <th className="p-3 font-bold">Total Payable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {!previewItems.length && (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-slate-500">
                      No eligible students are selected.
                    </td>
                  </tr>
                )}
                {previewItems.map((p) => (
                  <tr key={p.rollNo}>
                    <td className="p-3 font-medium text-slate-900 dark:text-white">{p.name}</td>
                    <td className="p-3 text-slate-500">{p.rollNo}</td>
                    <td className="p-3">Rs. {p.baseRent.toLocaleString()}</td>
                    <td className="p-3">Rs. {p.mess.toLocaleString()}</td>
                    <td className="p-3">Rs. {p.guestMeals.toLocaleString()}</td>
                    <td className="p-3 font-display font-bold text-indigo-600 dark:text-indigo-400">
                      Rs. {p.total.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              {previewItems.length > 0 && (
                <tfoot className="border-t border-slate-200 bg-slate-50 font-bold dark:border-white/10 dark:bg-white/5">
                  <tr>
                    <td colSpan="5" className="p-3 text-right">Selected total</td>
                    <td className="p-3 font-display text-indigo-600 dark:text-indigo-400">
                      Rs. {previewTotal.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {/* Execution Progress Log */}
          {isGenerating && (
            <div className="rounded-2xl bg-indigo-50/70 p-5 dark:bg-indigo-950/20 space-y-2">
              <div className="flex items-center gap-2 font-bold text-indigo-700 dark:text-indigo-300">
                <Loader2 size={16} className="animate-spin" />
                <span>Executing Template Method Pipeline...</span>
              </div>
              <div className="space-y-1 text-xs font-mono text-slate-700 dark:text-slate-300">
                {generationLogs.map((log) => (
                  <p key={log}>{log}</p>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4 border-t border-slate-100 dark:border-white/10">
            <Button variant="secondary" onClick={() => setStep(2)} disabled={isGenerating}>
              <ArrowLeft size={15} className="mr-1" /> Previous
            </Button>
            <Button onClick={handleStartGeneration} loading={isGenerating} disabled={!selectedStudentIds.length}>
              <Sparkles size={16} className="mr-1.5" /> Execute Generation
            </Button>
          </div>
        </Card>
      )}

      {/* Wizard Step 5: Completed */}
      {step === 5 && (
        <Card className="p-8 text-center space-y-4">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Invoices Successfully Generated!
          </h3>
          <p className="mx-auto max-w-md text-xs text-slate-500">
            Invoices for the {month} cycle have been generated, recorded in the financial ledger,
            and added to the billing dashboard.
          </p>
          <div className="flex justify-center gap-3 pt-4">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Generate Another Cycle
            </Button>
            <Button onClick={() => navigate("/admin/billing")}>
              View in Billing Dashboard <ArrowRight size={15} className="ml-1" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  User,
  Building,
  Calendar,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowLeft,
  History,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card, Input } from "../../../components/ui";
import { useBills as useBillingStore } from "../../../store";

export function AdminBill() {
  const { id } = useParams();
  const { bills, loading, error, adjustBill, updateBillStatus, rollbackBill, actions } =
    useBillingStore();

  // Find the requested bill by id or invoiceNo (no silent fallback to bills[0])
  const bill = bills.find((b) => b.id === id || b.invoiceNo === id) || null;

  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustmentType, setAdjustmentType] = useState("Fine"); // "Fine" | "Discount"
  const [adjustName, setAdjustName] = useState("");
  const [adjustAmount, setAdjustAmount] = useState(500);
  const [adjustReason, setAdjustReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 size={32} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl p-8 text-center space-y-3">
        <p className="text-rose-600 font-medium">
          {error?.response?.data?.message || error?.message || "Failed to load invoice."}
        </p>
        <div className="flex justify-center gap-2">
          <Button variant="secondary" onClick={actions.refresh}>
            Retry
          </Button>
          <Link to="/admin/billing">
            <Button>Back to Billing</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="mx-auto max-w-4xl p-8 text-center">
        <p className="text-slate-500">Invoice not found.</p>
        <Link to="/admin/billing">
          <Button className="mt-4">Back to Billing</Button>
        </Link>
      </div>
    );
  }

  const handleApplyAdjustment = async (e) => {
    e.preventDefault();
    if (!adjustName.trim()) {
      toast.error("Please specify a charge title.");
      return;
    }

    const delta = adjustmentType === "Discount" ? -Math.abs(adjustAmount) : Math.abs(adjustAmount);
    setIsSubmitting(true);

    try {
      await adjustBill(bill.id, {
        itemName: `${adjustName.trim()} (${adjustmentType})`,
        amount: delta,
        reason: adjustReason || `${adjustmentType} applied by administrator`,
        type: adjustmentType,
        currentItems: bill.items,
      });

      toast.success(`${adjustmentType} applied and saved to database!`);
      setIsAdjustModalOpen(false);
      setAdjustName("");
      setAdjustReason("");
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to adjust bill.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setIsSubmitting(true);
    try {
      await updateBillStatus(bill.id, newStatus);
      toast.success(`Invoice marked as ${newStatus}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to update status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRollback = async (revId) => {
    setIsSubmitting(true);
    try {
      await rollbackBill(bill.id, revId);
      toast.success("Successfully rolled back bill to selected revision state!");
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Rollback failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPaid = bill.status === "Paid";
  const isOverdue = bill.status === "Overdue";

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <header className="rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-7 text-white shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Invoice Dossier & Revision History
              </span>
            </div>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Invoice {bill.invoiceNo || bill.id}
            </h1>
            <p className="mt-1 text-sm text-indigo-100">
              Itemized charges, administrative adjustments, and revision rollbacks.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link to="/admin/billing">
              <Button
                variant="secondary"
                className="border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <ArrowLeft size={16} className="mr-1.5" /> Back to List
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Invoice Overview Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Cols: Main Invoice Breakup */}
        <div className="space-y-6 lg:col-span-2">
          {/* Metadata Card */}
          <Card className="p-6">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-white/10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Resident Profile
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {bill.studentName || bill.student}
                </h3>
                <p className="text-xs text-slate-500">
                  Month: {bill.month} {bill.rollNo && bill.rollNo !== "—" ? `· Roll No: ${bill.rollNo}` : ""}
                </p>
              </div>

              <div className="text-right space-y-2">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      isPaid
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                        : isOverdue
                          ? "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPaid ? "bg-emerald-500" : isOverdue ? "bg-rose-500" : "bg-amber-500"
                      }`}
                    />
                    {bill.status}
                  </span>
                  <p className="mt-1 text-xs text-slate-400">Due: {bill.dueDate || "—"}</p>
                </div>
                <div className="flex justify-end gap-1.5">
                  {!isPaid && (
                    <button
                      disabled={isSubmitting}
                      onClick={() => handleStatusChange("Paid")}
                      className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 dark:bg-emerald-950/30 dark:text-emerald-300"
                    >
                      Mark Paid
                    </button>
                  )}
                  {bill.status === "Pending" && (
                    <button
                      disabled={isSubmitting}
                      onClick={() => handleStatusChange("Overdue")}
                      className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:bg-rose-950/30 dark:text-rose-300"
                    >
                      Mark Overdue
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Line Items & Charges Breakdown
                </h4>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setAdjustmentType("Fine");
                      setIsAdjustModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400"
                  >
                    <Plus size={12} /> Add Fine
                  </button>
                  <button
                    onClick={() => {
                      setAdjustmentType("Discount");
                      setIsAdjustModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400"
                  >
                    <Minus size={12} /> Apply Discount
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="border-b bg-slate-50 text-slate-500 dark:bg-white/5">
                    <tr>
                      <th className="p-3">Description</th>
                      <th className="p-3">Category</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {bill.items?.map((item, idx) => {
                      const isNegative = item.amount < 0;
                      return (
                        <tr key={idx}>
                          <td className="p-3 font-medium text-slate-800 dark:text-white">
                            {item.name}
                          </td>
                          <td className="p-3 text-slate-500">{item.category || "Adjustment"}</td>
                          <td
                            className={`p-3 text-right font-display font-bold ${
                              isNegative
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            {isNegative ? "-" : ""}Rs. {Math.abs(item.amount).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="border-t bg-slate-50 font-bold text-slate-900 dark:bg-white/5 dark:text-white">
                    <tr>
                      <td colSpan="2" className="p-3 text-right">
                        Total Amount:
                      </td>
                      <td className="p-3 text-right text-base font-display font-extrabold text-indigo-600 dark:text-indigo-400">
                        Rs. {Number(bill.amount).toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </Card>
        </div>

        {/* Right 1 Col: Revision History & Memento Rollback */}
        <div>
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <div className="flex items-center gap-2">
                <History className="text-indigo-600 dark:text-indigo-400" size={18} />
                <h3 className="font-display font-bold text-slate-900 dark:text-white">
                  Revision History
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Every invoice alteration creates an immutable snapshot. Click rollback to restore any
              previous state.
            </p>

            {/* Timeline */}
            <div className="space-y-3.5">
              {bill.revisions?.map((rev, idx) => (
                <motion.div
                  key={rev.id || idx}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.2 }}
                  className="relative rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition hover:border-indigo-200 dark:border-white/10 dark:bg-white/5 dark:hover:border-indigo-500/30"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {rev.timestamp}
                      </span>
                      <p className="font-semibold text-xs text-slate-800 dark:text-white">
                        {rev.reason}
                      </p>
                      <p className="text-[11px] text-slate-500">Author: {rev.by}</p>
                    </div>
                    <span className="font-display font-bold text-xs text-slate-900 dark:text-white">
                      Rs. {Number(rev.amount).toLocaleString()}
                    </span>
                  </div>

                  {/* Rollback button (except for current top revision) */}
                  {idx > 0 && (rev.revisionId || rev.id) && (
                    <div className="mt-2.5 flex justify-end">
                      <button
                        disabled={isSubmitting}
                        onClick={() => handleRollback(rev.revisionId || rev.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-indigo-600 shadow-xs hover:bg-indigo-50 disabled:opacity-50 dark:bg-white/10 dark:text-indigo-300 dark:hover:bg-white/20"
                      >
                        <RotateCcw size={12} /> Rollback to this state
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Add Adjustment Modal */}
      <AnimatePresence>
        {isAdjustModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdjustModalOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#111832] dark:border dark:border-white/10"
            >
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Apply {adjustmentType} Adjustment
              </h3>
              <p className="text-xs text-slate-500">
                A new revision snapshot will be recorded in the audit trail.
              </p>

              <form onSubmit={handleApplyAdjustment} className="mt-4 space-y-3.5">
                <Input
                  label="Adjustment Title *"
                  value={adjustName}
                  onChange={(e) => setAdjustName(e.target.value)}
                  placeholder={
                    adjustmentType === "Fine"
                      ? "e.g. Room Inspection Damage Fine"
                      : "e.g. Sibling Concession Discount"
                  }
                />

                <Input
                  label="Amount (Rs.) *"
                  type="number"
                  min="50"
                  step="100"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(Number(e.target.value))}
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Administrative Reason
                  </label>
                  <textarea
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                    placeholder="Provide justification for financial audit..."
                    rows="2"
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setIsAdjustModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Record Adjustment</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

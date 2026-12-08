import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  TrendingUp,
  AlertTriangle,
  Building,
  User,
  Calendar,
  Image as ImageIcon,
  DollarSign,
  ShieldCheck,
  ChevronRight,
  Maximize2,
  X,
  FileText,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

import { Card, Button } from "../../components/ui";
import { useComplaints } from "../../store";
import { getRoomImage } from "../../lib/roomImages";

const STATUS_STEPS = [
  { status: "New", label: "Submitted", desc: "Complaint filed by student and awaiting Admin review" },
  { status: "In Review", label: "In Review", desc: "Admin is inspecting and assessing the issue" },
  { status: "Approved", label: "Approved", desc: "Repair or action approved by Admin" },
  { status: "Resolved", label: "Resolved", desc: "Issue resolved and ticket closed by Admin" },
];

export function ComplaintDetail() {
  const { id } = useParams();
  const { data: complaints, actions } = useComplaints();

  const complaint = complaints.find((c) => c.id === id) || complaints[0];

  const [cost, setCost] = useState(complaint?.cost ?? 0);
  const [remarks, setRemarks] = useState("");
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  // Modal state for Reject
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!complaint) {
    return (
      <div className="mx-auto max-w-7xl p-8">
        <Card className="p-12 text-center">
          <p className="font-display text-xl font-bold">Complaint Not Found</p>
          <Link to="/admin/complaints" className="mt-4 inline-block text-indigo-600">
            Return to complaints board
          </Link>
        </Card>
      </div>
    );
  }

  // Fallback photos for demonstration if none attached
  const photos =
    complaint.photos && complaint.photos.length > 0
      ? complaint.photos
      : [getRoomImage("Double"), getRoomImage("Triple")];

  const handleStatusChange = async (nextStatus, defaultRemark) => {
    setSubmitting(true);
    try {
      await actions.updateComplaintStatus(complaint.id, {
        status: nextStatus,
        cost: Number(cost) || 0,
        remark: remarks.trim() || defaultRemark,
      });
      toast.success(`Complaint status updated to ${nextStatus}.`);
      setRemarks("");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Status update failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectRemarks.trim()) {
      toast.error("Please enter mandatory rejection remarks.");
      return;
    }
    setSubmitting(true);
    try {
      await actions.updateComplaintStatus(complaint.id, {
        status: "Rejected",
        cost: Number(cost) || 0,
        remark: `Rejected by Admin: ${rejectRemarks.trim()}`,
      });
      toast.success("Complaint marked as Rejected.");
      setShowRejectModal(false);
      setRejectRemarks("");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Rejection failed");
    } finally {
      setSubmitting(false);
    }
  };

  const normalizedStatus = complaint.status === "Open" ? "New" : complaint.status;
  const activeStepIndex = STATUS_STEPS.findIndex((s) => s.status === normalizedStatus);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <header className="rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-7 text-white shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Link
                to="/admin/complaints"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-200 hover:text-white"
              >
                <ArrowLeft size={14} /> Back to Board
              </Link>
            </div>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Complaint Detail & Admin Review
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-indigo-100">
              Review complaint details, estimate repair costs, and update status directly.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                complaint.status === "Resolved"
                  ? "bg-emerald-400 text-emerald-950"
                  : complaint.status === "Approved"
                    ? "bg-purple-400 text-purple-950"
                    : complaint.status === "Rejected"
                      ? "bg-rose-400 text-rose-950"
                      : "bg-amber-400 text-amber-950"
              }`}
            >
              {complaint.status}
            </span>
          </div>
        </div>
      </header>

      {/* Admin Status Workflow */}
      <Card className="p-6">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Admin Complaint Lifecycle
        </h3>
        <p className="text-xs text-slate-500">
          Managed exclusively by Admin: New → In Review → Approved → Resolved
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {STATUS_STEPS.map((node, idx) => {
            const isCurrent = activeStepIndex === idx;
            const isPassed = activeStepIndex > idx || normalizedStatus === "Resolved";

            return (
              <div
                key={node.status}
                className={`relative flex flex-col justify-between rounded-2xl border p-4 transition-all duration-300 ${
                  isCurrent
                    ? "border-indigo-600 bg-indigo-50/50 shadow-soft ring-2 ring-indigo-500/20 dark:bg-indigo-950/20 dark:border-indigo-500"
                    : isPassed
                      ? "border-emerald-200 bg-emerald-50/30 dark:border-emerald-900/40 dark:bg-emerald-950/10"
                      : "border-slate-200/80 bg-slate-50/50 dark:border-white/5 dark:bg-white/5 opacity-70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {idx + 1}. {node.label}
                  </span>
                  {isPassed ? (
                    <CheckCircle size={16} className="text-emerald-500" />
                  ) : isCurrent ? (
                    <motion.div
                      animate={{ scale: [1, 1.25, 1] }}
                      transition={{ repeat: Infinity, duration: 1.8 }}
                      className="h-2.5 w-2.5 rounded-full bg-indigo-600"
                    />
                  ) : (
                    <Clock size={16} className="text-slate-400" />
                  )}
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{node.desc}</p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Complaint Dossier & Photos */}
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Ticket Information
              </span>
              <span className="text-xs text-slate-400">{complaint.date}</span>
            </div>

            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {complaint.title}
            </h2>

            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-white/5">
                <span className="text-slate-400">Student</span>
                <p className="font-semibold text-slate-900 dark:text-white">{complaint.student}</p>
                <p className="text-[11px] text-slate-400">{complaint.rollNo || "FA2200"}</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-white/5">
                <span className="text-slate-400">Room</span>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {complaint.roomNo || "Room A-204"}
                </p>
                <p className="text-[11px] text-amber-600">Maintenance linked</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-white/5">
                <span className="text-slate-400">Category & Priority</span>
                <p className="font-semibold text-slate-900 dark:text-white">{complaint.category}</p>
                <p className="text-[11px] font-bold text-rose-600">{complaint.priority} Priority</p>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-400">Problem Description</span>
              <p className="mt-1.5 rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-700 leading-relaxed dark:bg-white/5 dark:text-slate-300">
                {complaint.description}
              </p>
            </div>

            {/* Attached Photos with Lightbox */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">
                  Attached Photographs ({photos.length})
                </span>
                <span className="text-[11px] text-indigo-600 dark:text-indigo-400">
                  Click to inspect in lightbox
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo, i) => (
                  <div
                    key={i}
                    onClick={() => setLightboxPhoto(photo)}
                    className="group relative h-28 cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 transition hover:shadow-glow dark:border-white/10 dark:bg-white/5"
                  >
                    <img
                      src={photo}
                      alt={`Inspection photo ${i + 1}`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 opacity-0 transition group-hover:opacity-100">
                      <Maximize2 size={18} className="text-white" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity History */}
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Remarks & Transition Audit
              </span>
              <div className="mt-3 space-y-2.5">
                {(complaint.history || []).map((h, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-100 p-2.5 text-xs dark:border-white/5"
                  >
                    <div className="flex items-center justify-between">
                      <b className="text-indigo-600 dark:text-indigo-400">{h.step}</b>
                      <span className="text-[10px] text-slate-400">{h.timestamp}</span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{h.remark}</p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Authorized by: {h.by || "Admin"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Admin Review & Status Controls */}
        <div className="space-y-6">
          <Card className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Admin Action Control Centre
              </span>
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Status: {normalizedStatus}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Estimated Repair Expenditure (PKR)
              </label>
              <div className="relative mt-1.5">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">
                  Rs.
                </span>
                <input
                  type="number"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm font-semibold outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  placeholder="e.g. 4500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Admin Remarks (optional)
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add review notes, repair details, or resolution remarks..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            {/* Admin Status Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <Button
                variant="secondary"
                onClick={() =>
                  handleStatusChange("In Review", "Complaint is under review by Admin.")
                }
                disabled={submitting || normalizedStatus === "In Review"}
                className="w-full text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/20"
              >
                <Clock size={15} className="mr-1.5" /> Mark In Review
              </Button>

              <Button
                onClick={() => handleStatusChange("Approved", "Complaint approved by Admin.")}
                disabled={submitting || normalizedStatus === "Approved"}
                className="w-full bg-indigo-600 text-white shadow-soft hover:bg-indigo-700"
              >
                <CheckCircle size={15} className="mr-1.5" /> Approve Complaint
              </Button>

              <Button
                variant="secondary"
                onClick={() =>
                  handleStatusChange(
                    "Resolved",
                    "Maintenance verified and complaint resolved by Admin.",
                  )
                }
                disabled={submitting || normalizedStatus === "Resolved"}
                className="w-full text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
              >
                <CheckCircle size={15} className="mr-1.5" /> Mark Resolved
              </Button>

              <Button
                variant="secondary"
                onClick={() => setShowRejectModal(true)}
                disabled={submitting || normalizedStatus === "Rejected"}
                className="w-full text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
              >
                <XCircle size={15} className="mr-1.5" /> Reject Ticket
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Remarks Modal for Reject */}
      <AnimatePresence>
        {showRejectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRejectModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Reject Complaint Ticket
                </h3>
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <p className="text-xs text-slate-500">
                  Provide a rejection reason for the student and audit records.
                </p>
                <textarea
                  rows={4}
                  value={rejectRemarks}
                  onChange={(e) => setRejectRemarks(e.target.value)}
                  placeholder="Enter remarks..."
                  className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setShowRejectModal(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmReject}
                  disabled={submitting || !rejectRemarks.trim()}
                  className="bg-rose-600 text-white hover:bg-rose-700"
                >
                  Confirm Rejection
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPhoto(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative z-10 max-h-[90vh] max-w-3xl overflow-hidden rounded-3xl bg-slate-900 shadow-2xl"
            >
              <button
                onClick={() => setLightboxPhoto(null)}
                className="absolute right-4 top-4 z-20 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-900"
              >
                <X size={20} />
              </button>
              <img
                src={lightboxPhoto}
                alt="Enlarged complaint inspection view"
                className="max-h-[85vh] w-auto object-contain"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ComplaintDetail;

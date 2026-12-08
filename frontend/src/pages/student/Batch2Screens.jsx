import { useState, useMemo, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  ChefHat,
  MessageSquare,
  Star,
  User,
  Camera,
  Check,
  Plus,
  X,
  Globe,
  Shield,
  Settings,
  CreditCard,
  BedDouble,
  AlertCircle,
  Moon,
  Sun,
  Utensils,
  Calendar,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  Smartphone,
  Copy,
} from "lucide-react";
import { Button, Card, Tabs, Input, AnimatedCounter } from "../../components/ui";
import { StudentPageHeader } from "../../components/layout/StudentPageHeader";
import { SmartImage } from "../../components/ui/SmartImage";
import { useMockData } from "../../hooks/useMockData";
import { useComplaints, useMess, useNotifications, useProfile, useRoomRequests } from "../../store";
import { useAuth } from "../../context/AuthContext";
import { paymentService } from "../../services/paymentService";
import { useDesktopTilt } from "../../lib/useDesktopTilt";
import { getMealImage } from "../../lib/mealImages";
const Shell = ({ title, children }) => {
  const { loading } = useMockData(true);
  return (
    <div className="mx-auto max-w-7xl p-5 sm:p-8 print:p-0">
      <StudentPageHeader title={title} />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3, 4].map((x) => (
            <div className="h-36 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" key={x} />
          ))}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          {children}
        </motion.div>
      )}
    </div>
  );
};
export function Complaints() {
  const { user } = useAuth();
  const { data: complaints, loading: complaintsLoading, actions } = useComplaints();
  const { room } = useRoomRequests();
  const myName = user?.name || "Student";
  const myComplaints = (complaints || []).filter(
    (c) => !user?.id || !c.studentId || c.studentId === user.id || c.student === myName,
  );

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Plumbing",
    description: "",
    priority: "Medium",
  });
  const [photos, setPhotos] = useState([]);
  const [photoError, setPhotoError] = useState("");
  const [toast, setToast] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);

  const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
  const handleFiles = (files) => {
    setPhotoError("");
    Array.from(files).forEach((f) => {
      if (!f.type.startsWith("image/")) {
        const msg = `"${f.name}" is not a supported image file.`;
        setPhotoError(msg);
        setToast(msg);
        setTimeout(() => setToast(""), 3500);
        return;
      }
      if (f.size > MAX_PHOTO_BYTES) {
        const msg = `"${f.name}" exceeds the 2 MB size limit.`;
        setPhotoError(msg);
        setToast(msg);
        setTimeout(() => setToast(""), 3500);
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => setPhotos((prev) => [...prev, e.target.result]);
      reader.readAsDataURL(f);
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await actions.createComplaint({
        ...form,
        student: myName,
        rollNo: user?.rollNo || "",
        roomNo: room?.number || "",
        photos,
      });
      setForm({ title: "", category: "Plumbing", description: "", priority: "Medium" });
      setPhotos([]);
      setShowForm(false);
      setToast("Complaint filed successfully!");
      setTimeout(() => setToast(""), 3000);
    } catch (err) {
      setToast(err.message);
      setTimeout(() => setToast(""), 4000);
    }
  };

  const open = myComplaints.filter((c) => c.status === "New" || c.status === "Open").length;
  const inReview = myComplaints.filter((c) => c.status === "In Review").length;
  const resolved = myComplaints.filter((c) => c.status === "Resolved").length;

  const categories = ["All", ...new Set(myComplaints.map((c) => c.category))];
  const statuses = ["All", "New", "In Review", "Approved", "Resolved"];

  const filtered = myComplaints.filter((c) => {
    const matchCat = catFilter === "All" || c.category === catFilter;
    const matchSt = statusFilter === "All" || c.status === statusFilter;
    const matchSrch =
      !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSt && matchSrch;
  });

  const statusColor = (s) => {
    if (s === "Resolved") return "bg-emerald-100 text-emerald-700";
    if (s === "Approved") return "bg-cyan-100 text-cyan-700";
    if (s === "In Review") return "bg-amber-100 text-amber-700";
    return "bg-slate-100 text-slate-600";
  };

  return (
    <Shell title="Complaints">
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`mb-4 rounded-xl p-3 text-sm font-semibold ${toast.includes("success") ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30" : "bg-rose-50 text-rose-700 dark:bg-rose-900/30"}`}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPI Row */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid flex-1 gap-4 sm:grid-cols-3">
          {[
            ["Open", open, "border-rose-500/20 bg-rose-50/50 dark:bg-rose-500/5"],
            ["In Review", inReview, "border-amber-500/20 bg-amber-50/50 dark:bg-amber-500/5"],
            ["Resolved", resolved, "border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-500/5"],
          ].map(([label, count, style]) => (
            <motion.div key={label} whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
              <Card className={`p-5 border transition-shadow hover:shadow-md ${style}`}>
                <p className="text-sm text-slate-500">{label}</p>
                <AnimatedCounter value={count} className="font-display text-3xl font-bold" />
              </Card>
            </motion.div>
          ))}
        </div>
        <Button className="flex-shrink-0" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "+ File Complaint"}
        </Button>
      </div>

      {/* New Complaint Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            key="form"
            initial={{ opacity: 0, height: 0, overflow: "hidden" }}
            animate={{ opacity: 1, height: "auto", overflow: "visible" }}
            exit={{ opacity: 0, height: 0, overflow: "hidden" }}
          >
            <Card className="mb-5 p-6">
              <h2 className="mb-4 font-bold text-lg">New Complaint</h2>
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Title</label>
                  <input
                    required
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Brief description of issue"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold mb-1">Category</label>
                    <select
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    >
                      {[
                        "Plumbing",
                        "Electrical",
                        "Furniture",
                        "Internet",
                        "Cleanliness",
                        "Other",
                      ].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1">Priority</label>
                    <select
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                      value={form.priority}
                      onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    >
                      {["Low", "Medium", "High"].map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Description</label>
                  <textarea
                    required
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Describe the issue in detail..."
                  />
                </div>

                {/* Drag & Drop Photo Upload */}
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Attach Photos <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <div
                    onDragEnter={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      handleFiles(e.dataTransfer.files);
                    }}
                    onClick={() => document.getElementById("complaint-photo-input").click()}
                    className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition ${dragging ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 hover:border-indigo-400 dark:border-white/10"}`}
                  >
                    <Camera className="mx-auto mb-2 text-slate-400" size={28} />
                    <p className="text-sm text-slate-500">Drag & drop photos or click to browse</p>
                    <input
                      id="complaint-photo-input"
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleFiles(e.target.files)}
                    />
                  </div>
                  {photoError && (
                    <p className="mt-2 text-xs font-semibold text-rose-500">{photoError}</p>
                  )}
                  {photos.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {photos.map((src, i) => (
                        <div key={i} className="group relative">
                          <img
                            src={src}
                            alt=""
                            className="h-20 w-24 rounded-xl border border-slate-200 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                            className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-xs text-white group-hover:flex"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button type="submit">Submit Complaint</Button>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <Card className="mb-5 p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <span className="self-center text-xs font-bold uppercase text-slate-400">Status:</span>
            {statuses.map((s) => {
              const active = statusFilter === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`relative rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${active ? "text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"}`}
                >
                  {active && (
                    <motion.span
                      layoutId="complaint-status-pill"
                      transition={{ duration: 0.2 }}
                      className="absolute inset-0 rounded-xl bg-indigo-600 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{s}</span>
                </button>
              );
            })}
          </div>
          <div className="relative">
            <MessageSquare
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-48 rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-white/5">
          <span className="text-xs font-bold uppercase text-slate-400">Category:</span>
          {categories.map((c) => {
            const active = catFilter === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`relative rounded-xl px-3 py-1 text-xs font-semibold transition-colors ${active ? "text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"}`}
              >
                {active && (
                  <motion.span
                    layoutId="complaint-cat-pill"
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 rounded-xl bg-violet-600 shadow-sm"
                  />
                )}
                <span className="relative z-10">{c === "All" ? "All Categories" : c}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* List */}
      {complaintsLoading && myComplaints.length === 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((k) => (
            <div
              key={k}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80 p-5 dark:border-white/10 dark:bg-white/5"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <MessageSquare size={36} className="mx-auto text-slate-300 dark:text-slate-600" />
          <p className="mt-3 font-semibold text-slate-700 dark:text-slate-200">
            No complaints found
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try adjusting your status, category, or search filter.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((x, i) => (
            <motion.div
              key={x.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link to={`/student/complaints/${x.id}`}>
                <Card className="p-5 transition hover:-translate-y-1 hover:shadow-md">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="shrink-0 text-indigo-600" size={20} />
                      <div>
                        <h2 className="font-bold leading-snug">{x.title}</h2>
                        <p className="text-sm text-slate-500">
                          {x.category} · {x.date}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${statusColor(x.status)}`}
                    >
                      {x.status}
                    </span>
                  </div>
                  {x.photos?.length > 0 && (
                    <div className="mt-3 flex gap-2">
                      {x.photos.slice(0, 3).map((src, pi) => (
                        <img
                          key={pi}
                          src={src}
                          alt=""
                          className="h-14 w-16 rounded-lg object-cover"
                        />
                      ))}
                    </div>
                  )}
                  <div className="mt-3 h-1.5 rounded-full bg-slate-100 dark:bg-white/5">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{
                        width:
                          x.status === "Resolved"
                            ? "100%"
                            : x.status === "Approved"
                              ? "75%"
                              : x.status === "In Review"
                                ? "50%"
                                : "15%",
                      }}
                    />
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </Shell>
  );
}
export function ComplaintTracker() {
  const { id } = useParams();
  const { data: complaints, actions } = useComplaints();
  const item = complaints.find((c) => c.id === id) ||
    complaints[0] || {
      title: "Complaint",
      status: "In Review",
      priority: "Medium",
      history: [],
      photos: [],
    };

  const [hoveredStar, setHoveredStar] = useState(0);
  const [rating, setRating] = useState(item.rating || 0);
  const [ratingDone, setRatingDone] = useState(!!item.rating);
  const [lightboxSrc, setLightboxSrc] = useState(null);

  const submitRating = async (r) => {
    setRating(r);
    await actions.addComplaintRating(item.id, r);
    setRatingDone(true);
  };

  const steps = ["Submitted", "In Review", "Approved", "Resolved"];
  const stepOrder = { New: 0, Open: 0, "In Review": 1, Approved: 2, Resolved: 3 };
  const currentStepIdx = stepOrder[item.status] ?? 0;
  const reachedStep = (step) => {
    const idx = steps.indexOf(step);
    if (idx !== -1 && idx <= currentStepIdx) return true;
    return item.history?.some((h) => h.step.toLowerCase().includes(step.toLowerCase()));
  };

  const priorityColor =
    item.priority === "High"
      ? "text-rose-600 bg-rose-50 dark:bg-rose-500/10"
      : item.priority === "Medium"
        ? "text-amber-600 bg-amber-50 dark:bg-amber-500/10"
        : "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10";

  const statusColor =
    item.status === "Resolved"
      ? "bg-emerald-100 text-emerald-700"
      : item.status === "Approved"
        ? "bg-cyan-100 text-cyan-700"
        : item.status === "In Review"
          ? "bg-amber-100 text-amber-700"
          : "bg-slate-100 text-slate-600";

  return (
    <Shell
      title="Complaint Tracker"
      pattern={{ name: "Chain of Responsibility", category: "Behavioral" }}
    >
      {/* Photo Lightbox */}
      <AnimatePresence>
        {lightboxSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setLightboxSrc(null)}
          >
            <motion.img
              src={lightboxSrc}
              alt="Complaint photo"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="max-h-[85vh] max-w-full rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setLightboxSrc(null)}
              className="absolute right-6 top-6 rounded-full bg-white/20 p-2 text-white hover:bg-white/30"
            >
              <X size={22} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: Details + Timeline */}
        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold">{item.title}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {item.category} · Room {item.roomNo} · {item.date}
                </p>
              </div>
              <div className="flex gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusColor}`}>
                  {item.status}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${priorityColor}`}>
                  {item.priority}
                </span>
              </div>
            </div>
            {item.description && (
              <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-white/5 dark:text-slate-300">
                {item.description}
              </p>
            )}

            {/* Attached Photos */}
            {item.photos?.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Attached Photos
                </p>
                <div className="flex flex-wrap gap-2">
                  {item.photos.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setLightboxSrc(src)}
                      className="overflow-hidden rounded-xl border border-slate-200 transition hover:scale-105"
                    >
                      <img src={src} alt="" className="h-20 w-24 object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Approval Timeline */}
          <Card className="p-6">
            <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
              Approval Timeline
            </p>
            <div className="relative space-y-0">
              {steps.map((step, i) => {
                const reached = reachedStep(step);
                const histEntry = item.history?.find((h) =>
                  h.step.toLowerCase().includes(step.toLowerCase()),
                );
                return (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex gap-4 pb-6 last:pb-0"
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition ${reached ? "border-indigo-600 bg-indigo-600" : "border-slate-200 bg-white dark:border-white/10 dark:bg-transparent"}`}
                      >
                        {reached && <Check size={10} className="text-white" />}
                      </div>
                      {i < steps.length - 1 && (
                        <div
                          className={`mt-1 w-0.5 flex-1 min-h-[24px] transition ${reached ? "bg-indigo-300" : "bg-slate-200 dark:bg-white/10"}`}
                        />
                      )}
                    </div>
                    <div className="pb-1">
                      <p
                        className={`font-semibold text-sm ${reached ? "text-indigo-700 dark:text-indigo-400" : "text-slate-400"}`}
                      >
                        {step}
                      </p>
                      {histEntry && (
                        <div className="mt-1 text-xs text-slate-500 space-y-0.5">
                          <p>{histEntry.remark}</p>
                          <p className="font-mono text-slate-400">
                            {histEntry.by} · {histEntry.timestamp}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right: History Feed + Star Rating */}
        <div className="space-y-5">
          <Card className="p-6">
            <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
              Activity Feed
            </p>
            {item.history?.length === 0 ? (
              <p className="text-sm text-slate-400">No activity yet.</p>
            ) : (
              <div className="space-y-4">
                {[...item.history].reverse().map((h, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex gap-3"
                  >
                    <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                      {h.by?.[0] || "A"}
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 text-sm flex-1 dark:bg-white/5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{h.step}</span>
                        <span className="text-xs font-mono text-slate-400">{h.timestamp}</span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">{h.remark}</p>
                      <p className="mt-0.5 text-xs text-slate-400">By: {h.by}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>

          {/* Star Rating (shown only if Resolved) */}
          {item.status === "Resolved" && (
            <Card className="p-6">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Rate the Resolution
              </p>
              {ratingDone ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center"
                >
                  <div className="flex justify-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={28}
                        className={s <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-emerald-600">
                    Thank you for your feedback!
                  </p>
                </motion.div>
              ) : (
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <motion.button
                      key={s}
                      aria-label={`Rate ${s} out of 5 stars`}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      type="button"
                      onMouseEnter={() => setHoveredStar(s)}
                      onMouseLeave={() => setHoveredStar(0)}
                      onClick={() => submitRating(s)}
                    >
                      <Star
                        size={28}
                        className={
                          s <= (hoveredStar || rating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300 dark:text-white/20"
                        }
                      />
                    </motion.button>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </Shell>
  );
}

export function Mess() {
  const [day, setDay] = useState("Monday");
  const [selectedPlanSlug, setSelectedPlanSlug] = useState("standard");
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [guestDate, setGuestDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [guestMeal, setGuestMeal] = useState("Dinner");
  const [guestCount, setGuestCount] = useState(1);
  const [toast, setToast] = useState("");

  const { data: messData, actions } = useMess();
  const { enabled: canHover } = useDesktopTilt(4);

  const selectedPlan =
    messData?.plans?.find((plan) => plan.slug === selectedPlanSlug) || messData?.plans?.[0];

  const daysList = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const dayMenu = selectedPlan?.days?.[day] || messData?.days?.[day] || {
    breakfast: "Chicken paratha & chai",
    lunch: "Daal chawal",
    dinner: "Chicken karahi",
  };

  const mealConfig = [
    {
      type: "Breakfast",
      time: "07:30 - 09:30 AM",
      name: dayMenu.breakfast,
      cal: dayMenu.details?.breakfast?.calories || 480,
      isVeg:
        !dayMenu.breakfast.toLowerCase().includes("chicken") &&
        !dayMenu.breakfast.toLowerCase().includes("egg"),
      price: 150,
      items: Array.isArray(dayMenu.details?.breakfast?.items) ? dayMenu.details.breakfast.items : [],
      img: getMealImage(dayMenu.details?.breakfast?.photo, dayMenu.breakfast, "breakfast"),
    },
    {
      type: "Lunch",
      time: "12:30 - 02:30 PM",
      name: dayMenu.lunch,
      cal: dayMenu.details?.lunch?.calories || 650,
      isVeg:
        !dayMenu.lunch.toLowerCase().includes("chicken") &&
        !dayMenu.lunch.toLowerCase().includes("beef"),
      price: 200,
      items: Array.isArray(dayMenu.details?.lunch?.items) ? dayMenu.details.lunch.items : [],
      img: getMealImage(dayMenu.details?.lunch?.photo, dayMenu.lunch, "lunch"),
    },
    {
      type: "Dinner",
      time: "07:30 - 09:30 PM",
      name: dayMenu.dinner,
      cal: dayMenu.details?.dinner?.calories || 720,
      isVeg:
        !dayMenu.dinner.toLowerCase().includes("chicken") &&
        !dayMenu.dinner.toLowerCase().includes("biryani") &&
        !dayMenu.dinner.toLowerCase().includes("mutton"),
      price: 250,
      items: Array.isArray(dayMenu.details?.dinner?.items) ? dayMenu.details.dinner.items : [],
      img: getMealImage(dayMenu.details?.dinner?.photo, dayMenu.dinner, "dinner"),
    },
  ];

  const submitGuestMeal = async (e) => {
    e.preventDefault();
    try {
      await actions.requestGuestMeal({
        date: guestDate,
        meal: guestMeal,
        count: guestCount,
      });
      setShowGuestModal(false);
      setToast(`Guest meal request for ${guestCount} guest(s) was submitted.`);
      setTimeout(() => setToast(""), 3000);
    } catch (error) {
      setToast(error.response?.data?.message || error.message || "Unable to submit guest meal request.");
      setTimeout(() => setToast(""), 4000);
    }
  };

  return (
    <Shell title="Mess & Dining" pattern={{ name: "Strategy", category: "Behavioral" }}>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
        >
          {toast}
        </motion.div>
      )}

      {/* Top Controls: 7-Day Sliding Tabs */}
      {(messData?.plans || []).length > 0 && (
        <div className="mb-4 grid gap-2 sm:grid-cols-3">
          {messData.plans.map((plan) => (
            <motion.button
              key={plan.slug}
              type="button"
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedPlanSlug(plan.slug)}
              className={`rounded-xl border p-3 text-left text-xs transition ${
                selectedPlan?.slug === plan.slug
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm dark:border-indigo-400 dark:bg-indigo-500/10 dark:text-indigo-200"
                  : "border-slate-200 bg-white hover:shadow-sm dark:border-white/10 dark:bg-white/5"
              }`}
            >
              <span className="block font-bold">{plan.name}</span>
              <span>Rs. {Number(plan.monthlyFee).toLocaleString()}/month</span>
            </motion.button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white/60 p-1.5 backdrop-blur dark:border-white/10 dark:bg-white/5">
          {daysList.map((d) => {
            const active = day === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDay(d)}
                className={`relative z-10 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {d.slice(0, 3)}
                {active && (
                  <motion.span
                    layoutId="mess-day"
                    className="absolute inset-0 -z-10 rounded-xl bg-indigo-600 shadow-sm"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <Button
          onClick={() => setShowGuestModal(true)}
          className="flex items-center gap-1.5 text-xs"
        >
          <Plus size={14} /> Request Guest Meal
        </Button>
      </div>

      {/* Meals Grid for Selected Day */}
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {mealConfig.map((meal, i) => {
          return (
            <motion.div
              key={meal.type}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.22 }}
              whileHover={canHover ? { y: -4 } : undefined}
            >
              <Card
                className="group overflow-hidden border border-slate-200/80 shadow-md transition-all duration-300 hover:shadow-xl dark:border-white/10"
              >
                <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-900">
                  <SmartImage
                    src={meal.img}
                    alt={meal.name}
                    className={`h-full w-full object-cover transition-transform duration-500 ${canHover ? "group-hover:scale-105" : ""}`}
                  />
                <span
                  className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md ${
                    meal.isVeg ? "bg-emerald-500/85 text-white" : "bg-rose-500/85 text-white"
                  }`}
                >
                  {meal.isVeg ? "Veg" : "Non-Veg"}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {meal.type} · {meal.time}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {meal.name}
                </h3>
                {meal.items.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {meal.items.map((item, idx) => (
                      <span
                        key={`${item}-${idx}`}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-1.5 text-xs text-slate-500">
                  {meal.cal} kcal · Nutritious hostel dining
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/5 text-xs">
                  <span className="text-slate-400">Plan Status:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {selectedPlan?.name ? `${selectedPlan.name} Plan` : "Active in Admin Plan"}
                  </span>
                </div>
              </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Live Monthly Estimate & Guest Meals Section */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Live Monthly Mess Bill
          </p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-base font-bold text-indigo-600">Rs.</span>
            <AnimatedCounter value={(selectedPlan?.monthlyFee || messData?.monthlyEstimate || 5200).toLocaleString()} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Calculated from your Admin-assigned meal plan plus guest meal charges.
          </p>

          <div className="mt-5 rounded-2xl bg-indigo-50/70 p-4 dark:bg-indigo-500/10 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Assigned Plan:</span>
              <b>{selectedPlan?.name || messData?.plan || "Standard"}</b>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Monthly Base Rate:</span>
              <b>Rs. {(selectedPlan?.monthlyFee || messData?.monthlyEstimate || 5200).toLocaleString()}</b>
            </div>
          </div>
        </Card>

        {/* Guest Meals History */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="font-bold text-base">Guest Meal Bookings</h3>
              <p className="text-xs text-slate-400">Additional vouchers booked under your room</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold dark:bg-white/5">
              {(messData?.guestMeals || []).length} Booked
            </span>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-white/5">
            {!messData?.guestMeals || messData.guestMeals.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No guest meals requested yet.
              </p>
            ) : (
              messData.guestMeals.map((gm) => (
                <div key={gm.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <b className="text-slate-900 dark:text-white">
                      {gm.date} · {gm.meal}
                    </b>
                    <span className="block text-slate-400">{gm.count} Guest(s)</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900 dark:text-white">Rs. {gm.cost}</span>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className={`ml-2 inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        gm.status === "Rejected"
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                          : gm.status === "Pending"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                      }`}
                    >
                      {gm.status}
                    </motion.span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Guest Meal Request Modal */}
      <AnimatePresence>
        {showGuestModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-[#111832] border border-slate-200 dark:border-white/10"
            >
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-display text-xl font-bold">Request Guest Meal</h3>
                <button
                  type="button"
                  onClick={() => setShowGuestModal(false)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={submitGuestMeal} className="mt-4 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Meal Date</label>
                  <input
                    type="date"
                    required
                    value={guestDate}
                    onChange={(e) => setGuestDate(e.target.value)}
                    className="w-full rounded-xl border p-2.5 dark:bg-white/5 dark:border-white/10"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Meal Type</label>
                  <select
                    value={guestMeal}
                    onChange={(e) => setGuestMeal(e.target.value)}
                    className="w-full rounded-xl border p-2.5 dark:bg-white/5 dark:border-white/10"
                  >
                    <option value="Breakfast">Breakfast (Rs. 200 / person)</option>
                    <option value="Lunch">Lunch (Rs. 350 / person)</option>
                    <option value="Dinner">Dinner (Rs. 400 / person)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Number of Guests</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                      className="h-9 w-9 rounded-xl border font-bold text-sm hover:bg-slate-100 dark:border-white/10"
                    >
                      -
                    </button>
                    <span className="font-bold text-sm w-6 text-center">{guestCount}</span>
                    <button
                      type="button"
                      onClick={() => setGuestCount((c) => Math.min(6, c + 1))}
                      className="h-9 w-9 rounded-xl border font-bold text-sm hover:bg-slate-100 dark:border-white/10"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                  <div className="flex justify-between font-bold text-sm">
                    <span>Extra Charge:</span>
                    <span>
                      Rs.{" "}
                      {guestCount *
                        (guestMeal === "Breakfast" ? 200 : guestMeal === "Lunch" ? 350 : 400)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Will be billed to your October monthly invoice.
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => setShowGuestModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Confirm & Add</Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Shell>
  );
}

export function Notifications() {
  const { data: notifList, unreadCount, actions } = useNotifications();
  const [activeTab, setActiveTab] = useState("All");

  const categories = ["All", "Unread", "Bills", "Complaints", "Room", "Notices"];

  const filtered = useMemo(() => {
    return notifList.filter((n) => {
      if (activeTab === "All") return true;
      if (activeTab === "Unread") return !n.read;
      return n.category?.toLowerCase() === activeTab.toLowerCase();
    });
  }, [notifList, activeTab]);

  const getCategoryCount = (cat) => {
    if (cat === "All") return notifList.length;
    if (cat === "Unread") return unreadCount;
    return notifList.filter((n) => n.category?.toLowerCase() === cat.toLowerCase()).length;
  };

  const getCategoryIcon = (cat) => {
    switch (cat?.toLowerCase()) {
      case "bills":
        return <CreditCard size={18} className="text-cyan-500" />;
      case "complaints":
        return <MessageSquare size={18} className="text-rose-500" />;
      case "room":
        return <BedDouble size={18} className="text-indigo-500" />;
      default:
        return <Bell size={18} className="text-amber-500" />;
    }
  };

  return (
    <Shell title="Notifications" pattern={{ name: "Observer", category: "Behavioral" }}>
      {/* Category Tabs with Badge Counts and Sliding Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white/60 p-1.5 backdrop-blur dark:border-white/10 dark:bg-white/5">
          {categories.map((cat) => {
            const active = activeTab === cat;
            const count = getCategoryCount(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveTab(cat)}
                className={`relative z-10 flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-300"
                  }`}
                >
                  {count}
                </span>
                {active && (
                  <motion.span
                    layoutId="notif-tab"
                    className="absolute inset-0 -z-10 rounded-xl bg-indigo-600 shadow-sm"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {unreadCount > 0 && (
          <Button
            variant="secondary"
            onClick={() => actions.markAllNotificationsRead()}
            className="text-xs shrink-0"
          >
            Mark all as read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      <div className="mt-6 space-y-3">
        {filtered.length === 0 ? (
          <Card className="p-12 text-center text-slate-400">
            <Bell className="mx-auto text-slate-300 dark:text-white/20" size={40} />
            <p className="mt-3 text-sm font-semibold">No notifications in {activeTab}</p>
          </Card>
        ) : (
          filtered.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              transition={{ delay: i * 0.04, duration: 0.2 }}
            >
              <Card
                className={`flex items-center gap-4 p-4.5 cursor-pointer border transition hover:shadow-md ${
                  !n.read
                    ? "border-indigo-500/30 bg-indigo-50/20 dark:bg-indigo-500/5"
                    : "border-slate-200/70 dark:border-white/10"
                }`}
                onClick={() => actions.markNotificationRead(n.id)}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/10">
                  {getCategoryIcon(n.category)}
                </div>

                <div className="flex-1 min-w-0">
                  <b className="block text-sm font-bold text-slate-900 dark:text-white truncate">
                    {n.title}
                  </b>
                  {n.message && (
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                      {n.message}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">
                    {n.date || "Today"} · Category: {n.category || "Notices"}
                  </p>
                </div>

                <motion.span
                  animate={{
                    scale: n.read ? 0.75 : 1,
                    opacity: n.read ? 0.3 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                  className={`flex h-2.5 w-2.5 shrink-0 rounded-full ${
                    n.read
                      ? "bg-slate-300 dark:bg-white/20"
                      : "bg-indigo-600 shadow-[0_0_10px_rgba(79,70,229,0.5)]"
                  }`}
                />
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </Shell>
  );
}

export function Profile() {
  const { user } = useAuth();
  const { data: profile, actions } = useProfile();
  const [tab, setTab] = useState("Personal");
  const [toast, setToast] = useState({ msg: "", ok: true });
  const [avatarSrc, setAvatarSrc] = useState(profile?.avatar || user?.avatar || null);
  const [saving, setSaving] = useState(false);
  const [copiedRoll, setCopiedRoll] = useState(false);

  const copyRollNumber = () => {
    if (!form.rollNo || form.rollNo === "—") return;
    navigator.clipboard?.writeText(String(form.rollNo)).catch(() => {});
    setCopiedRoll(true);
    setTimeout(() => setCopiedRoll(false), 1800);
  };

  const initialForm = useMemo(
    () => ({
      name: profile?.name || user?.name || "",
      email: profile?.email || user?.email || "",
      rollNo: profile?.rollNo || user?.rollNo || "—",
      phone: profile?.phone || user?.phone || "",
      room: profile?.room || user?.room || "No Room Allocated",
      department: profile?.department || user?.department || "",
      gender: profile?.gender || "Female",
      emergencyContact: profile?.emergencyContact || "",
    }),
    [profile, user],
  );

  const [form, setForm] = useState(initialForm);

  // Keep form & avatar in sync when profile loads
  useEffect(() => {
    setForm(initialForm);
    setAvatarSrc(profile?.avatar || user?.avatar || null);
  }, [initialForm, profile?.avatar, user?.avatar]);

  // Security password state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passError, setPassError] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Payment methods state (cards + JazzCash / Easypaisa)
  const [paymentMethods, setPaymentMethods] = useState({ name: "", cards: [], jazzCashNumber: "", easypaisaNumber: "" });
  const [jazzCashNumber, setJazzCashNumber] = useState("");
  const [easypaisaNumber, setEasypaisaNumber] = useState("");
  const [savingWallets, setSavingWallets] = useState(false);
  const [cardForm, setCardForm] = useState({
    cardholderName: user?.name || "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [editingCardId, setEditingCardId] = useState(null);
  const [savingCard, setSavingCard] = useState(false);

  const loadPaymentMethods = async () => {
    const methods = await paymentService.getPaymentMethods();
    setPaymentMethods(methods);
    setJazzCashNumber(methods.jazzCashNumber || "");
    setEasypaisaNumber(methods.easypaisaNumber || "");
    if (!editingCardId) {
      setCardForm((prev) => ({
        ...prev,
        cardholderName: prev.cardholderName || methods.name || user?.name || "",
      }));
    }
  };

  useEffect(() => {
    loadPaymentMethods().catch(() => {});
  }, []);

  const formatCardNumber = (val) => {
    const raw = val.replace(/\D/g, "").slice(0, 16);
    return raw.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiry = (val) => {
    const raw = val.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 3) return raw.slice(0, 2) + "/" + raw.slice(2);
    return raw;
  };

  const handleSaveWallets = async (e) => {
    e.preventDefault();
    setSavingWallets(true);
    try {
      const updated = await paymentService.updateWallets({ jazzCashNumber, easypaisaNumber });
      setPaymentMethods((prev) => ({ ...prev, ...updated }));
      showToast("JazzCash & Easypaisa numbers updated!");
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to update wallet numbers.", false);
    } finally {
      setSavingWallets(false);
    }
  };

  const handleSaveCard = async (e) => {
    e.preventDefault();
    setSavingCard(true);
    try {
      if (editingCardId) {
        await paymentService.updateCard(editingCardId, cardForm);
      } else {
        await paymentService.addCard(cardForm);
      }
      setEditingCardId(null);
      setCardForm({
        cardholderName: paymentMethods.name || user?.name || "",
        cardNumber: "",
        expiry: "",
        cvv: "",
      });
      await loadPaymentMethods();
      showToast(editingCardId ? "Payment card updated securely!" : "Payment card added securely!");
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to save payment card.", false);
    } finally {
      setSavingCard(false);
    }
  };

  const handleRemoveCard = async (id) => {
    try {
      await paymentService.removeCard(id);
      if (editingCardId === id) {
        setEditingCardId(null);
        setCardForm({
          cardholderName: paymentMethods.name || user?.name || "",
          cardNumber: "",
          expiry: "",
          cvv: "",
        });
      }
      await loadPaymentMethods();
      showToast("Payment card removed.");
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to remove card.", false);
    }
  };

  const isDirty = JSON.stringify(form) !== JSON.stringify(initialForm);

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast({ msg: "", ok: true }), 3500);
  };

  // Avatar upload persisted to backend User.avatar
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return showToast("Please select a valid image file.", false);
    }
    if (file.size > 750 * 1024) {
      return showToast("Image must be smaller than 750 KB.", false);
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result;
      if (!dataUrl) return;
      setAvatarSrc(dataUrl);
      try {
        await actions.updateProfile({ avatar: dataUrl });
        showToast("Profile picture updated!");
      } catch (err) {
        showToast(err.response?.data?.message || err.message || "Failed to update profile picture.", false);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!editingCardId && (profile?.name || user?.name)) {
      setCardForm((prev) => ({ ...prev, cardholderName: profile?.name || user?.name || "" }));
    }
  }, [profile?.name, user?.name, editingCardId]);

  const handleSavePersonal = async (e) => {
    if (e) e.preventDefault();
    if (!form.name.trim()) return showToast("Name cannot be empty.", false);
    if (!form.email.trim()) return showToast("Email cannot be empty.", false);
    if (!form.phone.trim()) return showToast("Phone cannot be empty.", false);
    setSaving(true);
    try {
      await actions.updateProfile(form);
      await loadPaymentMethods().catch(() => {});
      showToast("Profile updated successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to update profile.", false);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassError("");
    if (newPassword !== confirmPassword) {
      setPassError("New password and confirm password do not match.");
      return;
    }
    try {
      await actions.changePassword(oldPassword, newPassword);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password changed successfully!");
    } catch (err) {
      setPassError(err.message);
    }
  };

  // Password strength checks
  const checks = [
    ["8+ characters", newPassword.length >= 8],
    ["Uppercase letter", /[A-Z]/.test(newPassword)],
    ["Number", /\d/.test(newPassword)],
    ["Special symbol", /[^A-Za-z0-9]/.test(newPassword)],
  ];
  const passedCount = checks.filter(([, ok]) => ok).length;
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][passedCount] || "";
  const strengthColor =
    ["", "text-rose-500", "text-amber-500", "text-blue-500", "text-emerald-500"][passedCount] || "";

  const PasswordInput = ({ label, value, onChange, show, onToggle }) => (
    <div>
      <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <div className="relative">
        <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type={show ? "text" : "password"}
          required
          value={value}
          onChange={onChange}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-10 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
        />
        <button
          type="button"
          aria-label={show ? `Hide ${label}` : `Show ${label}`}
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  );

  return (
    <Shell title="My Profile">
      {/* Toast */}
      <AnimatePresence>
        {toast.msg && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`mb-4 rounded-xl p-3 text-sm font-semibold ${toast.ok ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"}`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Card with Avatar */}
      <Card className="p-6">
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          {/* Avatar with upload overlay */}
          <div className="group relative cursor-pointer shrink-0">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="Avatar"
                className="h-24 w-24 rounded-3xl object-cover shadow-xl"
              />
            ) : (
              <span className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-xl">
                <User size={44} />
              </span>
            )}
            <label
              htmlFor="avatar-upload"
              aria-label="Upload profile picture"
              className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-3xl bg-black/50 opacity-0 transition group-hover:opacity-100"
            >
              <Camera size={22} className="text-white" />
            </label>
            <input
              id="avatar-upload"
              aria-label="Upload profile picture"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="font-display text-2xl font-bold">{form.name}</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Check size={12} /> Verified Resident
              </span>
              {form.rollNo && form.rollNo !== "—" && (
                <button
                  type="button"
                  onClick={copyRollNumber}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-mono font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:text-indigo-300"
                >
                  <span>{form.rollNo}</span>
                  {copiedRoll ? (
                    <span className="inline-flex items-center gap-0.5 font-sans text-emerald-600 dark:text-emerald-400">
                      <Check size={11} /> Copied
                    </span>
                  ) : (
                    <Copy size={11} className="text-slate-400" />
                  )}
                </button>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {form.rollNo} ·{" "}
              {form.room && form.room !== "No Room Allocated"
                ? `Room ${form.room}`
                : "No Room Allocated"}{" "}
              · {form.department}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {form.email} · {form.phone}
            </p>
          </div>
        </div>
      </Card>

      {/* Tab Nav */}
      <div className="mt-6 flex gap-1 rounded-2xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-white/5">
        {[
          ["Personal", User, "Personal Details"],
          ["Payments", CreditCard, "Payment Methods"],
          ["Security", Lock, "Security & Password"],
        ].map(([key, Icon, label]) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`relative z-10 flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${active ? "text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`}
            >
              {active && (
                <motion.span
                  layoutId="studentProfileTab"
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-indigo-600 shadow-sm"
                />
              )}
              <Icon size={13} />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{key}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
      {/* ── Tab 1: Personal ── */}
      {tab === "Personal" && (
        <motion.form
          key="Personal"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          onSubmit={handleSavePersonal}
          className="mt-5"
        >
          <Card className="p-6">
            <h3 className="mb-4 font-bold text-base">Resident Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Phone Number <span className="text-rose-400">*</span>
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
                  placeholder="+92 300 0000000"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Emergency Contact
                </label>
                <input
                  value={form.emergencyContact}
                  onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
                  placeholder="+92 321 0000000"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Department
                </label>
                <input
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Gender
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
                >
                  {["Male", "Female", "Prefer not to say"].map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-500">
                  Roll Number (read-only)
                </label>
                <input
                  value={form.rollNo}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-400 dark:border-white/10 dark:bg-white/[0.03]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-500">
                  Allotted Room (read-only)
                </label>
                <input
                  value={form.room}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-400 dark:border-white/10 dark:bg-white/[0.03]"
                />
              </div>
            </div>
          </Card>

          {/* Floating unsaved-changes bar */}
          <AnimatePresence>
            {isDirty && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center justify-between gap-6 rounded-2xl border border-white/10 bg-slate-900/95 px-6 py-3 text-white shadow-2xl backdrop-blur-md lg:bottom-6"
              >
                <span className="text-xs font-semibold">You have unsaved changes</span>
                <div className="flex gap-2">
                  <Button variant="secondary" type="button" onClick={() => setForm(initialForm)}>
                    Reset
                  </Button>
                  <Button type="submit" loading={saving}>
                    Save Changes
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>
      )}

      {/* ── Tab 2: Payment Methods ── */}
      {tab === "Payments" && (
        <motion.div
          key="Payments"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mt-5 grid gap-6 lg:grid-cols-2"
        >
          <form onSubmit={handleSaveWallets}>
            <Card className="space-y-4 p-6">
              <div className="flex items-center gap-2">
                <Smartphone size={18} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-bold text-base">Mobile Wallets (JazzCash &amp; Easypaisa)</h3>
              </div>
              <p className="text-xs text-slate-500">
                Save your registered mobile wallet numbers for quick hostel fee checkout.
              </p>
              <Input
                label="JazzCash Account Number"
                placeholder="03001234567"
                value={jazzCashNumber}
                onChange={(e) => setJazzCashNumber(e.target.value)}
              />
              <Input
                label="Easypaisa Account Number"
                placeholder="03451234567"
                value={easypaisaNumber}
                onChange={(e) => setEasypaisaNumber(e.target.value)}
              />
              <Button type="submit" loading={savingWallets} className="w-full">
                Save Wallet Numbers
              </Button>
            </Card>
          </form>

          <Card className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard size={18} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-bold text-base">Saved Billing Cards</h3>
              </div>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Tokenized · No raw CVV stored
              </span>
            </div>

            {/* Static Card Preview */}
            <div className="relative flex h-40 flex-col justify-between rounded-2xl bg-gradient-to-br from-indigo-700 via-violet-700 to-cyan-600 p-5 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-black tracking-widest">HOSTELOPS</span>
                <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  {cardForm.cardNumber.replace(/\D/g, "").startsWith("5")
                    ? "Mastercard"
                    : paymentMethods.cards[0]?.brand || "VISA"}
                </span>
              </div>
              <p className="font-mono text-base tracking-widest">
                {cardForm.cardNumber ||
                  (paymentMethods.cards[0]
                    ? `•••• •••• •••• ${paymentMethods.cards[0].last4}`
                    : "•••• •••• •••• ••••")}
              </p>
              <div className="flex items-end justify-between text-xs">
                <div>
                  <p className="text-[9px] uppercase text-indigo-200">Cardholder</p>
                  <p className="font-semibold tracking-wide">
                    {(cardForm.cardholderName || paymentMethods.cards[0]?.cardholderName || form.name || "STUDENT NAME").toUpperCase()}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-indigo-200">Expires</p>
                  <p className="font-mono font-semibold">
                    {cardForm.expiry || paymentMethods.cards[0]?.expiry || "MM/YY"}
                  </p>
                </div>
              </div>
            </div>

            {paymentMethods.cards.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-white/5">
                No saved cards yet. Add a card below.
              </p>
            ) : (
              <div className="space-y-2">
                {paymentMethods.cards.map((saved) => (
                  <div
                    key={saved.id}
                    className={`flex items-center justify-between rounded-xl p-3 text-xs ${
                      editingCardId === saved.id
                        ? "bg-indigo-50 ring-1 ring-indigo-400 dark:bg-indigo-500/10"
                        : "bg-slate-50 dark:bg-white/5"
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {saved.brand} •••• {saved.last4}
                      </p>
                      <p className="text-slate-500">
                        {saved.cardholderName} · Expires {saved.expiry}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        onClick={() => {
                          setEditingCardId(saved.id);
                          setCardForm({
                            cardholderName: saved.cardholderName,
                            cardNumber: "",
                            expiry: saved.expiry,
                            cvv: "",
                          });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="font-semibold text-rose-500 hover:underline"
                        onClick={() => handleRemoveCard(saved.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSaveCard} className="space-y-3 border-t border-slate-100 pt-4 dark:border-white/10">
              {editingCardId && (
                <div className="flex items-center justify-between rounded-xl bg-indigo-50 px-3 py-2 text-xs text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                  <span>Editing saved card — enter card number &amp; CVV to re-tokenize</span>
                  <button
                    type="button"
                    className="font-bold underline"
                    onClick={() => {
                      setEditingCardId(null);
                      setCardForm({
                        cardholderName: paymentMethods.name || user?.name || "",
                        cardNumber: "",
                        expiry: "",
                        cvv: "",
                      });
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
              <Input
                label="Cardholder Name"
                required
                value={cardForm.cardholderName}
                onChange={(e) => setCardForm({ ...cardForm, cardholderName: e.target.value })}
              />
              <Input
                label="Card Number"
                required
                placeholder="4532 8921 7840 9124"
                value={cardForm.cardNumber}
                onChange={(e) => setCardForm({ ...cardForm, cardNumber: formatCardNumber(e.target.value) })}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Expiry (MM/YY)"
                  required
                  placeholder="08/28"
                  value={cardForm.expiry}
                  onChange={(e) => setCardForm({ ...cardForm, expiry: formatExpiry(e.target.value) })}
                />
                <Input
                  label="CVV"
                  type="password"
                  required
                  maxLength={4}
                  placeholder="•••"
                  value={cardForm.cvv}
                  onChange={(e) =>
                    setCardForm({ ...cardForm, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })
                  }
                />
              </div>
              <Button type="submit" loading={savingCard} className="w-full">
                {editingCardId ? "Update Card" : "Add Payment Card"}
              </Button>
            </form>
          </Card>
        </motion.div>
      )}

      {/* ── Tab 3: Security ── */}
      {tab === "Security" && (
        <motion.form
          key="Security"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          onSubmit={handlePasswordChange}
          className="mt-5 max-w-xl"
        >
          <Card className="space-y-5 p-6">
            <h3 className="font-bold text-base">Change Password</h3>
            <p className="text-xs text-slate-500">
              Demo current password:{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-white/10">Demo@1234</code>
            </p>

            {passError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
              >
                {passError}
              </motion.div>
            )}

            <PasswordInput
              label="Current Password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              show={showOld}
              onToggle={() => setShowOld((v) => !v)}
            />

            <PasswordInput
              label="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              show={showNew}
              onToggle={() => setShowNew((v) => !v)}
            />

            {/* Strength meter */}
            {newPassword.length > 0 && (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Password strength</span>
                  <span className={`text-xs font-bold ${strengthColor}`}>{strengthLabel}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <motion.div
                    animate={{ width: `${passedCount * 25}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${passedCount <= 1 ? "bg-rose-500" : passedCount === 2 ? "bg-amber-400" : passedCount === 3 ? "bg-blue-500" : "bg-emerald-500"}`}
                  />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {checks.map(([label, ok]) => (
                    <span
                      key={label}
                      className={`flex items-center gap-1 text-[11px] ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"}`}
                    >
                      <span
                        className={`inline-block h-1.5 w-1.5 rounded-full ${ok ? "bg-emerald-500" : "bg-slate-300"}`}
                      />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <PasswordInput
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              show={showConfirm}
              onToggle={() => setShowConfirm((v) => !v)}
            />

            {confirmPassword.length > 0 && confirmPassword !== newPassword && (
              <p className="text-xs text-rose-500">Passwords do not match</p>
            )}
            {confirmPassword.length > 0 &&
              confirmPassword === newPassword &&
              newPassword.length >= 8 && (
                <p className="text-xs text-emerald-600">✓ Passwords match</p>
              )}

            <Button type="submit" className="w-full">
              Update Password
            </Button>
          </Card>
        </motion.form>
      )}
      </AnimatePresence>
    </Shell>
  );
}

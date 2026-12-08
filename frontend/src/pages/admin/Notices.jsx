import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Send,
  Calendar,
  Clock,
  Layers,
  Users,
  Building,
  CheckCircle,
  XCircle,
  Radio,
  Search,
  Trash2,
  Edit2,
  Eye,
  Check,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card, Input } from "../../components/ui";
import { AdminPageHeader } from "../../components/layout/AdminPageHeader";
import { useNotices, useStudents } from "../../store";
import { roomService } from "../../services/roomService";

const CATEGORIES = ["Info", "Urgent", "Event", "Payment", "Maintenance", "Dining"];
const AUDIENCES = ["All", "Floor", "Specific"];

export function Notices() {
  const { notices, actions } = useNotices();
  const { students } = useStudents();
  const [floors, setFloors] = useState([]);

  // Form states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState("Info");
  const [audienceType, setAudienceType] = useState("All");
  const [selectedFloor, setSelectedFloor] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [studentSearch, setStudentSearch] = useState("");

  useEffect(() => {
    roomService
      .getFloorConfigurations(true)
      .then((list) => {
        const normalized = (list || [])
          .map((f) => ({
            id: f._id || f.id,
            name: f.name || `Floor ${f.floorNumber}`,
            floorNumber: Number(f.floorNumber ?? 0),
          }))
          .sort((a, b) => a.floorNumber - b.floorNumber);
        setFloors(normalized);
        if (normalized.length > 0) {
          setSelectedFloor((prev) => prev || normalized[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const approvedStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return (students || [])
      .filter((s) => s.status === "Active" || !s.status)
      .filter(
        (s) =>
          !q ||
          (s.name || "").toLowerCase().includes(q) ||
          (s.rollNo || "").toLowerCase().includes(q),
      )
      .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [students, studentSearch]);
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [publishing, setSubmitting] = useState(false);

  // Animated 3-subscriber broadcast panel
  const [broadcastState, setBroadcastState] = useState(null); // { active: boolean, noticeTitle: string }

  // Past notices filter & search
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState("All");

  // Edit modal
  const [editingNotice, setEditingNotice] = useState(null);

  const toggleStudent = (id) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handlePublish = async (e) => {
    e?.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Please provide both a notice title and message content.");
      return;
    }

    const floorObj = floors.find((f) => f.id === selectedFloor || f.name === selectedFloor);
    if (audienceType === "Floor" && !floorObj) {
      toast.error("Please select a target floor.");
      return;
    }
    if (audienceType === "Specific" && selectedStudentIds.length === 0) {
      toast.error("Please select at least one student.");
      return;
    }

    let targetDesc = "All Residents";
    if (audienceType === "Floor") {
      targetDesc = floorObj.name;
    } else if (audienceType === "Specific") {
      targetDesc = `${selectedStudentIds.length} Specific Student(s)`;
    }

    setSubmitting(true);
    try {
      await actions.createNotice({
        title: title.trim(),
        tag,
        audience: audienceType === "Specific" ? "Students" : audienceType,
        targetIds:
          audienceType === "Floor"
            ? [floorObj.id]
            : audienceType === "Specific"
              ? selectedStudentIds
              : [],
        targetFloor: audienceType === "Floor" ? floorObj.name : "",
        target: targetDesc,
        content: content.trim(),
        scheduled: isScheduled ? scheduledDate : null,
      });

      // Trigger 3-subscriber broadcast animation panel
      setBroadcastState({
        noticeTitle: title.trim(),
        target: targetDesc,
      });

      toast.success("Notice published and dispatched!");
      setTitle("");
      setContent("");
      setSelectedStudentIds([]);
      setIsScheduled(false);
      setScheduledDate("");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to publish notice");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this notice?")) {
      try {
        await actions.deleteNotice(id);
        toast.success("Notice deleted.");
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || "Failed to delete notice");
      }
    }
  };

  const handleUpdate = async () => {
    if (!editingNotice.title.trim()) return;
    try {
      await actions.updateNotice(editingNotice.id, {
        title: editingNotice.title,
        tag: editingNotice.tag,
        content: editingNotice.content,
      });
      toast.success("Notice updated successfully.");
      setEditingNotice(null);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to update notice");
    }
  };

  const filteredNotices = useMemo(() => {
    return (notices || []).filter((n) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTitle = (n.title || "").toLowerCase().includes(q);
        const matchContent = (n.content || "").toLowerCase().includes(q);
        if (!matchTitle && !matchContent) return false;
      }
      if (filterTag !== "All" && n.tag !== filterTag) return false;
      return true;
    });
  }, [notices, search, filterTag]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <AdminPageHeader
        eyebrow="Broadcasting & Communications"
        title="Hostel Notices & Broadcasts"
        description="Publish targeted announcements synchronized instantly across student notifications, websocket pushes, and system audit trails."
      />

      {/* Broadcast Subscriber Live Confirmation Panel */}
      <AnimatePresence>
        {broadcastState && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="border-indigo-500 bg-indigo-50/60 p-6 dark:bg-indigo-950/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-soft">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-slate-900 dark:text-white">
                      Notice Broadcast Confirmed
                    </h3>
                    <p className="text-xs text-slate-500">
                      Dispatched for "{broadcastState.noticeTitle}" → {broadcastState.target}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setBroadcastState(null)}
                  className="rounded-lg p-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:text-indigo-300"
                >
                  Dismiss
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 shadow-soft dark:bg-slate-900">
                  <CheckCircle size={16} className="text-emerald-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      1. In-App Notification
                    </p>
                    <p className="text-[11px] text-slate-400">Active on Student Portal feed</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 shadow-soft dark:bg-slate-900">
                  <Radio size={16} className="text-indigo-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      2. WebSocket Push
                    </p>
                    <p className="text-[11px] text-slate-400">Broadcasted to active sessions</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 shadow-soft dark:bg-slate-900">
                  <CheckCircle size={16} className="text-purple-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      3. Audit Log Registry
                    </p>
                    <p className="text-[11px] text-slate-400">Immutable timestamp logged</p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Composer & Live Preview Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Notice Composer */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Compose Notice
            </h2>
            <span className="text-xs font-semibold text-slate-400">Admin Dispatch</span>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Notice Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Scheduled Water Pipeline Maintenance"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </div>

          {/* Category Chips */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category Classification
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const isSelected = tag === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTag(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-soft"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Audience Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Target Audience
            </label>
            <div className="mt-2 flex rounded-xl bg-slate-100 p-1 dark:bg-white/5">
              {AUDIENCES.map((aud) => {
                const isActive = audienceType === aud;
                return (
                  <button
                    key={aud}
                    type="button"
                    onClick={() => setAudienceType(aud)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? "bg-white text-indigo-600 shadow-sm dark:bg-white/10 dark:text-white"
                        : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {aud === "All"
                      ? "All Residents"
                      : aud === "Floor"
                        ? "Specific Floor"
                        : "Specific Students"}
                  </button>
                );
              })}
            </div>

            {/* Floor Sub-options */}
            {audienceType === "Floor" && (
              <div className="mt-3 flex flex-wrap gap-2">
                {floors.length === 0 ? (
                  <p className="text-xs text-slate-400">No floors available.</p>
                ) : (
                  floors.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFloor(f.id)}
                      className={`flex-1 min-w-[110px] rounded-xl border p-2 text-xs font-medium transition ${
                        selectedFloor === f.id
                          ? "border-indigo-600 bg-indigo-50/50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300"
                          : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"
                      }`}
                    >
                      {f.name}
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Specific Students Multi-chip Selector */}
            {audienceType === "Specific" && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    Select recipient students ({selectedStudentIds.length} selected):
                  </span>
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search name or roll no..."
                    className="w-44 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                </div>
                <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-white/10">
                  {approvedStudents.length === 0 ? (
                    <p className="p-2 text-xs text-slate-400">No matching students found.</p>
                  ) : (
                    approvedStudents.map((s) => {
                      const isSelected = selectedStudentIds.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => toggleStudent(s.id)}
                          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                            isSelected
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
                          }`}
                        >
                          {isSelected && <Check size={12} />}
                          <span>{s.name}</span>
                          {s.rollNo && s.rollNo !== "—" && (
                            <span className={isSelected ? "text-indigo-200" : "text-slate-400"}>
                              ({s.rollNo})
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Message Content */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Notice Content <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Provide clear details, instructions, or important dates for residents..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </div>

          {/* Schedule Toggle */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-white/5">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-400" />
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Schedule for Later
                </p>
                <p className="text-[11px] text-slate-400">Publish at future date & time</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isScheduled}
              onChange={(e) => setIsScheduled(e.target.checked)}
              className="h-4 w-4 rounded accent-indigo-600"
            />
          </div>

          {isScheduled && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Scheduled Date
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>
          )}

          {/* Action */}
          <Button
            onClick={handlePublish}
            disabled={publishing || !title.trim() || !content.trim()}
            className="w-full bg-indigo-600 text-white shadow-soft hover:bg-indigo-700"
          >
            <Send size={15} className="mr-1.5" />
            {isScheduled ? "Schedule Notice" : "Broadcast Notice to All Subscribers"}
          </Button>
        </Card>

        {/* Right: Live Preview Panel */}
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Eye size={16} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Live Resident Preview
                </h3>
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                WYSIWYG
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-5 shadow-soft dark:border-white/10 dark:from-slate-900/40 dark:to-slate-800/20">
              <div className="flex items-start justify-between">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    tag === "Urgent"
                      ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                      : tag === "Payment"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                        : "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                  }`}
                >
                  {tag}
                </span>
                <span className="text-[11px] text-slate-400">Today</span>
              </div>

              <h4 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                {title.trim() || "Notice Title Appears Here"}
              </h4>

              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {content.trim() ||
                  "The notice body text as seen by hostel students and residents will render dynamically here..."}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400 dark:border-white/5">
                <span>
                  Target:{" "}
                  <b>
                    {audienceType === "All"
                      ? "All Residents"
                      : audienceType === "Floor"
                        ? selectedFloor
                        : `${selectedStudentIds.length} Students`}
                  </b>
                </span>
                <span>By: Hostel Administration</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Past Notices List */}
      <Card className="overflow-hidden p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Published Notices Archive
            </h2>
            <p className="text-xs text-slate-500">
              Showing {filteredNotices.length} of {notices.length} communications
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notices..."
                className="rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            <select
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none transition dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {filteredNotices.map((n, idx) => {
            const borderColor =
              n.tag === "Urgent"
                ? "border-l-rose-500"
                : n.tag === "Payment"
                  ? "border-l-amber-500"
                  : n.tag === "Maintenance"
                    ? "border-l-cyan-500"
                    : n.tag === "Dining"
                      ? "border-l-emerald-500"
                      : "border-l-indigo-500";
            const badgeColor =
              n.tag === "Urgent"
                ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                : n.tag === "Payment"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                  : n.tag === "Maintenance"
                    ? "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300"
                    : n.tag === "Dining"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300";
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.03, 0.2), duration: 0.2 }}
                className={`flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 border-l-4 ${borderColor} bg-white/80 p-4 transition hover:shadow-sm dark:border-white/10 dark:bg-white/[0.02] sm:flex-row sm:items-center`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badgeColor}`}>
                      {n.tag || "Info"}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      {n.target || "All Residents"}
                    </span>
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                      {n.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{n.content}</p>
                  <p className="text-[11px] text-slate-400">
                    Published: {n.date || "Recent"}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingNotice(n)}
                    className="text-slate-500 hover:text-indigo-600"
                  >
                    <Edit2 size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(n.id)}
                    className="text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </motion.div>
            );
          })}
          {filteredNotices.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center dark:border-white/10">
              <Bell size={28} className="mx-auto text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                No matching notices found
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Publish a new announcement above or clear your search filters.
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingNotice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingNotice(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Edit Notice
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Title
                </label>
                <input
                  type="text"
                  value={editingNotice.title}
                  onChange={(e) => setEditingNotice((prev) => ({ ...prev, title: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Content
                </label>
                <textarea
                  rows={4}
                  value={editingNotice.content || ""}
                  onChange={(e) =>
                    setEditingNotice((prev) => ({ ...prev, content: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setEditingNotice(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdate} className="bg-indigo-600 text-white">
                  Save Changes
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Notices;

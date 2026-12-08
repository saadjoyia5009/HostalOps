import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Layers,
  ChevronRight,
  GripVertical,
  Wrench,
  Zap,
  Wifi,
  Package,
} from "lucide-react";
import toast from "react-hot-toast";

import { Card } from "../../components/ui";
import { useComplaints } from "../../store";

const COLUMNS = [
  { id: "New", label: "New Complaints", color: "indigo" },
  { id: "In Review", label: "In Review", color: "amber" },
  { id: "Approved", label: "Approved / In Work", color: "purple" },
  { id: "Resolved", label: "Resolved", color: "emerald" },
];

const CATEGORIES = ["All", "Plumbing", "Electrical", "Internet", "Furniture", "Cleanliness"];
const PRIORITIES = ["All", "High", "Medium", "Low"];

export function Complaints() {
  const { data: complaints, actions } = useComplaints();

  // Filters
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");

  // Drag and Drop state
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const filteredComplaints = useMemo(() => {
    return (complaints || []).filter((c) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTitle = (c.title || "").toLowerCase().includes(q);
        const matchStudent = (c.student || "").toLowerCase().includes(q);
        const matchRoom = (c.roomNo || "").toLowerCase().includes(q);
        if (!matchTitle && !matchStudent && !matchRoom) return false;
      }
      if (selectedCategory !== "All" && c.category !== selectedCategory) return false;
      if (selectedPriority !== "All" && c.priority !== selectedPriority) return false;
      return true;
    });
  }, [complaints, search, selectedCategory, selectedPriority]);

  const handleDragStart = (e, id) => {
    e.dataTransfer.setData("text/plain", id);
    setDraggingId(id);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverCol(null);
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    if (dragOverCol !== colId) {
      setDragOverCol(colId);
    }
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const complaintId = e.dataTransfer.getData("text/plain");
    setDragOverCol(null);
    setDraggingId(null);

    if (!complaintId) return;
    const currentComplaint = (complaints || []).find((c) => c.id === complaintId);
    if (!currentComplaint || currentComplaint.status === targetStatus) return;

    try {
      await actions.updateComplaintStatus(complaintId, {
        status: targetStatus,
        remark: `Moved to ${targetStatus} via Kanban board.`,
      });
      toast.success(`Complaint status changed to '${targetStatus}'`);
    } catch (err) {
      toast.error(err.message || "Failed to update complaint status");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <header className="rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-7 text-white shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Operations & Maintenance
              </span>
            </div>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Complaints Kanban Board
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-indigo-100">
              Drag and drop complaints across status stages to advance approval chains and trigger
              automated room updates.
            </p>
          </div>
        </div>
      </header>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between dark:bg-white/5">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, student, room..."
            className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none transition dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Priority:</span>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none transition dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
            >
              {PRIORITIES.map((pri) => (
                <option key={pri} value={pri}>
                  {pri === "All" ? "All Priorities" : `${pri} Priority`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((col) => {
          const colItems = filteredComplaints.filter((c) => {
            if (col.id === "New") return c.status === "New" || c.status === "Open";
            if (col.id === "In Review") return c.status === "In Review";
            if (col.id === "Approved") return c.status === "Approved";
            if (col.id === "Resolved") return c.status === "Resolved" || c.status === "Rejected";
            return c.status === col.id;
          });
          const isOver = dragOverCol === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`flex flex-col rounded-3xl border transition-all duration-200 p-4 min-h-[500px] ${
                isOver
                  ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20 dark:bg-indigo-950/20"
                  : "border-slate-200/80 bg-slate-50/60 dark:border-white/10 dark:bg-slate-900/40"
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      col.id === "New"
                        ? "bg-indigo-500"
                        : col.id === "In Review"
                          ? "bg-amber-500"
                          : col.id === "Approved"
                            ? "bg-purple-500"
                            : "bg-emerald-500"
                    }`}
                  />
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {col.label}
                  </h3>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-sm dark:bg-white/10 dark:text-slate-300">
                  {colItems.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="mt-3 flex-1 space-y-3">
                <AnimatePresence>
                  {colItems.map((item) => {
                    const isBeingDragged = draggingId === item.id;

                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: isBeingDragged ? 0.4 : 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        draggable
                        onDragStart={(e) => handleDragStart(e, item.id)}
                        onDragEnd={handleDragEnd}
                        className="group cursor-grab active:cursor-grabbing"
                      >
                        <Card className="p-4 transition-all duration-200 hover:shadow-soft hover:border-indigo-300 dark:hover:border-indigo-500/30">
                          {/* Priority & Category */}
                          <div className="flex items-center justify-between">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                item.priority === "High"
                                  ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                                  : item.priority === "Low"
                                    ? "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                                    : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                              }`}
                            >
                              {item.priority || "Medium"}
                            </span>

                            <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                              <span className="text-[11px] font-medium">{item.category}</span>
                              <GripVertical
                                size={14}
                                className="opacity-40 group-hover:opacity-100"
                              />
                            </div>
                          </div>

                          {/* Title */}
                          <h4 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition dark:text-white dark:group-hover:text-indigo-400">
                            {item.title}
                          </h4>

                          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                            {item.description}
                          </p>

                          {/* Student & Room Info */}
                          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 pt-2.5 dark:border-white/5">
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-slate-200">
                                {item.student}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {item.roomNo || "Room A-204"}
                              </p>
                            </div>

                            <span className="rounded-lg bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                              {item.cost > 0 ? `Rs. ${item.cost}` : "Cost TBD"}
                            </span>
                          </div>

                          {/* Link to detail */}
                          <div className="mt-3 flex justify-end">
                            <Link
                              to={`/admin/complaints/${item.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Manage complaint <ChevronRight size={13} />
                            </Link>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {colItems.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
                    <p className="text-xs">Drop items here</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Complaints;

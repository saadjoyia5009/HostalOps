import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  CreditCard,
  Building,
  CheckCircle,
  X,
  AlertCircle,
  ArrowRight,
  Trash2,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card, Input, AnimatedCounter } from "../../components/ui";
import { useStudents, useRooms, useBills } from "../../store";
import { fadeUp } from "../../lib/motion";

export function Students() {
  const { students, actions, loading } = useStudents();
  const { rooms } = useRooms();
  const { bills } = useBills();

  // Search & Filters
  const [search, setSearch] = useState("");
  const [selectedFloor, setSelectedFloor] = useState("All");
  const [selectedBillStatus, setSelectedBillStatus] = useState("All");
  const [selectedRoomStatus, setSelectedRoomStatus] = useState("All");

  // Sorting
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Add Student Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: "",
    rollNo: "",
    department: "Computer Science",
    gender: "Female",
    roomNo: "",
  });

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!newStudent.name.trim() || !newStudent.rollNo.trim()) {
      toast.error("Name and Roll Number are required.");
      return;
    }
    try {
      await actions.addStudent(newStudent);
      toast.success(`Student ${newStudent.name} registered.`);
      setIsAddModalOpen(false);
      setNewStudent({
        name: "",
        rollNo: "",
        department: "Computer Science",
        gender: "Female",
        roomNo: "",
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to register student.");
    }
  };

  const getAssociatedBillsCount = (student) => {
    if (!student) return 0;
    return bills.filter(
      (b) =>
        b.studentId === student.id ||
        b.studentName === student.name ||
        b.student === student.name ||
        (student.rollNo && student.rollNo !== "—" && b.rollNo === student.rollNo),
    ).length;
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await actions.deleteStudent(deleteTarget.id);
      const roomNote = res?.releasedRoomNo
        ? ` Released Room ${res.releasedRoomNo} (${res.releasedBedNo || "Bed"}).`
        : "";
      toast.success(`Student ${deleteTarget.name} deleted.${roomNote}`);
      setDeleteTarget(null);
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Failed to delete student.";
      toast.error(msg);
      if (err?.response?.status === 404) {
        setDeleteTarget(null);
        actions.refresh();
      }
    } finally {
      setIsDeleting(false);
    }
  };

  // Enrich student records with live room and bill info
  const enrichedStudents = useMemo(() => {
    return students.map((s) => {
      // Find latest bill for this student
      const studentBill = bills.find(
        (b) =>
          b.studentId === s.id ||
          b.studentName === s.name ||
          b.student === s.name ||
          (s.rollNo && s.rollNo !== "—" && b.rollNo === s.rollNo),
      );
      const billStatus = studentBill?.status || "Paid";

      // Match room info
      const room = rooms.find((r) => r.no === s.roomNo) || {
        floor: "First",
      };

      const roomStatus = s.roomNo && s.roomNo !== "Unassigned" ? "Allotted" : "Pending";

      return {
        ...s,
        floor: room.floor || "First",
        billStatus,
        roomStatus,
      };
    });
  }, [students, bills, rooms]);

  // Filtered and Sorted
  const filteredStudents = useMemo(() => {
    return enrichedStudents
      .filter((s) => {
        const query = search.toLowerCase().trim();
        const matchesSearch =
          !query ||
          s.name.toLowerCase().includes(query) ||
          s.rollNo.toLowerCase().includes(query) ||
          (s.roomNo && s.roomNo.toLowerCase().includes(query));

        const matchesFloor = selectedFloor === "All" || s.floor === selectedFloor;
        const matchesBill = selectedBillStatus === "All" || s.billStatus === selectedBillStatus;
        const matchesRoom = selectedRoomStatus === "All" || s.roomStatus === selectedRoomStatus;

        return matchesSearch && matchesFloor && matchesBill && matchesRoom;
      })
      .sort((a, b) => {
        let valA = a[sortField] || "";
        let valB = b[sortField] || "";
        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
  }, [
    enrichedStudents,
    search,
    selectedFloor,
    selectedBillStatus,
    selectedRoomStatus,
    sortField,
    sortDirection,
  ]);

  // Pagination Slice
  const totalPages = Math.ceil(filteredStudents.length / pageSize) || 1;
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, currentPage]);

  // Summary Counters
  const allottedCount = enrichedStudents.filter((s) => s.roomStatus === "Allotted").length;
  const defaultersCount = enrichedStudents.filter((s) => s.billStatus === "Overdue").length;
  const dueCount = enrichedStudents.filter(
    (s) => s.billStatus === "Pending" || s.billStatus === "Due" || s.billStatus === "Unpaid",
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <motion.header
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-7 text-white shadow-soft"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-indigo-100">Student Affairs & Directory</p>
            <h1 className="mt-1 font-display text-3xl font-bold">Residents Directory</h1>
            <p className="mt-2 text-sm text-indigo-100/90">
              Manage resident enrollments, room allotments, and financial dues across the hostel.
            </p>
          </div>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-white text-indigo-700 hover:bg-white/90 shadow-lg"
          >
            <Plus size={18} /> Add Student
          </Button>
        </div>
      </motion.header>

      {/* Summary Chips with Animated Count-up */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Students", count: students.length, color: "text-indigo-600" },
          { label: "Room Allotted", count: allottedCount, color: "text-emerald-600" },
          { label: "Pending Bills", count: dueCount, color: "text-amber-600" },
          { label: "Defaulters", count: defaultersCount, color: "text-rose-600" },
        ].map((item) => (
          <Card key={item.label} className="p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {item.label}
            </p>
            <div className={`mt-2 font-display text-3xl font-bold ${item.color}`}>
              <AnimatedCounter value={item.count || 0} />
            </div>
          </Card>
        ))}
      </section>

      {/* Search & Filter Bar */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={17}
            />
            <input
              type="text"
              placeholder="Search by student name, roll number, or room..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm dark:border-white/10 dark:bg-white/5"
            />
          </div>
          {search && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch("");
                setCurrentPage(1);
              }}
            >
              Clear
            </Button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-white/5 text-xs">
          <span className="font-bold text-slate-400 uppercase tracking-wider">Room Status:</span>
          {["All", "Allotted", "Pending"].map((status) => (
            <button
              key={status}
              onClick={() => {
                setSelectedRoomStatus(status);
                setCurrentPage(1);
              }}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                selectedRoomStatus === status
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
              }`}
            >
              {status}
            </button>
          ))}

          <span className="ml-2 font-bold text-slate-400 uppercase tracking-wider">
            Bill Status:
          </span>
          {["All", "Paid", "Pending", "Overdue"].map((status) => (
            <button
              key={status}
              onClick={() => {
                setSelectedBillStatus(status);
                setCurrentPage(1);
              }}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                selectedBillStatus === status
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
              }`}
            >
              {status}
            </button>
          ))}

          <span className="ml-2 font-bold text-slate-400 uppercase tracking-wider">Floor:</span>
          {["All", "Ground", "First", "Second"].map((fl) => (
            <button
              key={fl}
              onClick={() => {
                setSelectedFloor(fl);
                setCurrentPage(1);
              }}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                selectedFloor === fl
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
              }`}
            >
              {fl}
            </button>
          ))}
        </div>
      </Card>

      {/* Students Table & Cards */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-100 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : paginatedStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Users size={44} className="mx-auto text-slate-300 mb-3" />
            <p className="font-semibold">No students found matching your criteria.</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() => {
                setSearch("");
                setSelectedRoomStatus("All");
                setSelectedBillStatus("All");
                setSelectedFloor("All");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop Table View with Sortable Columns & Hover Rows */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-slate-50/80 font-bold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    <th
                      className="p-4 cursor-pointer hover:text-indigo-600"
                      onClick={() => handleSort("name")}
                    >
                      <span className="flex items-center gap-1.5">
                        Resident Name <ArrowUpDown size={14} />
                      </span>
                    </th>
                    <th
                      className="p-4 cursor-pointer hover:text-indigo-600"
                      onClick={() => handleSort("rollNo")}
                    >
                      <span className="flex items-center gap-1.5">
                        Roll Number <ArrowUpDown size={14} />
                      </span>
                    </th>
                    <th className="p-4">Department</th>
                    <th
                      className="p-4 cursor-pointer hover:text-indigo-600"
                      onClick={() => handleSort("roomNo")}
                    >
                      <span className="flex items-center gap-1.5">
                        Room <ArrowUpDown size={14} />
                      </span>
                    </th>
                    <th className="p-4">Bill Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {paginatedStudents.map((s) => (
                    <tr
                      key={s.id}
                      className="transition duration-150 hover:bg-indigo-50/40 dark:hover:bg-white/[0.03]"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 font-bold text-white text-xs shadow-sm">
                            {s.name[0]}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {s.name}
                            </span>
                            <span className="text-xs text-slate-400 block">
                              {s.gender || "Female"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {s.rollNo}
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-300">
                        {s.department || "Computer Science"}
                      </td>
                      <td className="p-4">
                        {s.roomNo && s.roomNo !== "Unassigned" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                            Room {s.roomNo}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500 dark:bg-white/5">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            s.billStatus === "Paid"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : s.billStatus === "Overdue"
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                                : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {s.billStatus}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/students/${s.id}`}
                            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-white/5 dark:text-indigo-400"
                          >
                            View <ArrowRight size={13} />
                          </Link>
                          <button
                            type="button"
                            aria-label={`Delete ${s.name}`}
                            onClick={() => setDeleteTarget(s)}
                            className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="grid gap-3 p-4 md:hidden">
              {paginatedStudents.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-white/10 dark:bg-white/[0.02]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-xs">
                        {s.name[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">{s.name}</h4>
                        <span className="text-xs text-slate-400">{s.rollNo}</span>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        s.billStatus === "Paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : s.billStatus === "Overdue"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {s.billStatus}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-slate-500 dark:border-white/5">
                    <span>{s.roomNo ? `Room ${s.roomNo}` : "Unassigned"}</span>
                    <div className="flex items-center gap-2">
                      <Link to={`/admin/students/${s.id}`}>
                        <Button variant="secondary" size="sm">
                          View Profile
                        </Button>
                      </Link>
                      <button
                        type="button"
                        aria-label={`Delete ${s.name}`}
                        onClick={() => setDeleteTarget(s)}
                        className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between border-t border-slate-100 p-4 dark:border-white/5">
              <span className="text-xs text-slate-400">
                Showing {(currentPage - 1) * pageSize + 1} -{" "}
                {Math.min(currentPage * pageSize, filteredStudents.length)} of{" "}
                {filteredStudents.length} residents
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  <ChevronLeft size={16} />
                </Button>
                <span className="text-xs font-semibold px-2">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Add Student Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsAddModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl dark:bg-[#111832] dark:border dark:border-white/10"
            >
              <div className="flex items-center justify-between border-b pb-4">
                <h2 className="text-lg font-bold">Register New Student</h2>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddStudent} className="mt-5 space-y-4">
                <Input
                  label="Full Name"
                  required
                  placeholder="e.g. Maham Noor"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                />
                <Input
                  label="Roll Number"
                  required
                  placeholder="e.g. FA2240"
                  value={newStudent.rollNo}
                  onChange={(e) => setNewStudent({ ...newStudent, rollNo: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold mb-1">Department</label>
                    <select
                      value={newStudent.department}
                      onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Software Engineering">Software Engineering</option>
                      <option value="Electrical Engineering">Electrical Engineering</option>
                      <option value="Business Administration">Business Administration</option>
                      <option value="Business Administration">Civil Engineering</option>
                      <option value="Business Administration">Mechanical Engineering</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1">Gender</label>
                    <select
                      value={newStudent.gender}
                      onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Assign Room (Optional)</label>
                  <select
                    value={newStudent.roomNo}
                    onChange={(e) => setNewStudent({ ...newStudent, roomNo: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                  >
                    <option value="">Unassigned (Allot later)</option>
                    {rooms.map((r) => (
                      <option key={r.id} value={r.no}>
                        Room {r.no} ({r.floor} · {r.type} · {r.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t dark:border-white/5">
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Register Resident</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Student Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => !isDeleting && setDeleteTarget(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-student-title"
              className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-[#111832] dark:border dark:border-white/10"
            >
              <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <h2
                      id="delete-student-title"
                      className="text-base font-bold text-slate-900 dark:text-white"
                    >
                      Delete Student Account
                    </h2>
                    <p className="text-xs text-slate-400">
                      Are you sure you want to delete this student?
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-xl p-1.5 hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-2xl bg-slate-50 p-4 text-xs space-y-1.5 dark:bg-white/5">
                  <p>
                    <span className="font-semibold text-slate-500">Student:</span>{" "}
                    <span className="font-bold text-slate-900 dark:text-white">
                      {deleteTarget.name}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Email / ID:</span>{" "}
                    <span className="font-mono text-slate-700 dark:text-slate-200">
                      {deleteTarget.email || deleteTarget.rollNo}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Room:</span>{" "}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {deleteTarget.roomNo && deleteTarget.roomNo !== "Unassigned"
                        ? deleteTarget.roomNo
                        : "Unassigned"}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Bed:</span>{" "}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {deleteTarget.bedNo || "—"}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Associated Bills:</span>{" "}
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      {getAssociatedBillsCount(deleteTarget)}
                    </span>
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Deleting this student will release their allocated bed, cancel pending requests
                  and active allotments, archive their bills, and remove their active student
                  records. This action cannot be easily reversed.
                </p>
              </div>

              <div className="mt-5 flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-white/10">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 size={14} className="mr-1.5 animate-spin" /> Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} className="mr-1.5" /> Delete Student
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Students;

import { useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  BedDouble,
  CreditCard,
  MessageSquare,
  Clock,
  ArrowLeft,
  Calendar,
  Building,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
  Phone,
  Mail,
} from "lucide-react";

import { Button, Card, AnimatedCounter } from "../../components/ui";
import { useStudents, useRooms, useBills, useComplaints, usePayments } from "../../store";
import { fadeUp } from "../../lib/motion";

export function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { students } = useStudents();
  const { rooms } = useRooms();
  const { bills } = useBills();
  const { data: complaints } = useComplaints();
  const { data: payments } = usePayments();

  const [activeTab, setActiveTab] = useState("Overview");

  // Find target student
  const student = useMemo(() => {
    return students.find((s) => s.id === id || s.rollNo === id) || null;
  }, [students, id]);

  // Student specific data
  const studentBills = useMemo(() => {
    return bills.filter((b) => b.student === student?.name || b.rollNo === student?.rollNo);
  }, [bills, student]);

  const studentComplaints = useMemo(() => {
    return complaints.filter((c) => c.student === student?.name || c.rollNo === student?.rollNo);
  }, [complaints, student]);

  const studentRoom = useMemo(() => {
    return rooms.find((r) => r.no === student?.roomNo || r.id === student?.roomNo);
  }, [rooms, student]);

  const roommates = useMemo(
    () =>
      (studentRoom?.bedSlots || [])
        .filter(
          (bed) =>
            !bed.isVacant &&
            bed.studentId &&
            bed.studentId !== student?.id &&
            bed.studentName,
        )
        .map((bed) => ({
          id: bed.studentId,
          name: bed.studentName,
          rollNo: bed.studentRollNo || "—",
          bedNo: bed.bedNo,
        })),
    [studentRoom, student?.id],
  );

  const totalDue = useMemo(() => {
    return studentBills
      .filter((b) => b.status === "Due" || b.status === "Overdue" || b.status === "Unpaid")
      .reduce((sum, b) => sum + (Number(b.amount || b.total) || 0), 0);
  }, [studentBills]);

  const hasOverdue = studentBills.some((b) => b.status === "Overdue");

  if (!student) {
    return (
      <div className="mx-auto max-w-7xl p-5 sm:p-8">
        <Card className="p-10 text-center">
          <h1 className="font-display text-xl font-bold">Student not found</h1>
          <p className="mt-2 text-sm text-slate-500">This student no longer exists in the directory.</p>
          <Button className="mt-5" onClick={() => navigate("/admin/students")}>Back to students</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Back Link */}
      <Link
        to="/admin/students"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition"
      >
        <ArrowLeft size={14} /> Back to Residents Directory
      </Link>

      {/* Profile Hero Banner */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft dark:border-white/10 dark:bg-[#111832]"
      >
        <div className="h-32 bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 p-6" />
        <div className="relative px-6 pb-6 pt-0">
          <div className="-mt-14 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white p-1 shadow-xl ring-4 ring-white dark:bg-slate-900 dark:ring-slate-900">
                <div className="flex h-full w-full items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-3xl font-bold text-white">
                  {student.name[0]}
                </div>
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {student.name}
                  </h1>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    Active Resident
                  </span>
                  {hasOverdue && (
                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                      Defaulter
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {student.rollNo} · {student.department || "Computer Science"} ·{" "}
                  {student.gender || "Female"}
                </p>
              </div>
            </div>

            {/* Quick Actions in Hero */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(`/admin/allotment?studentId=${student.id}`)}
              >
                Allot Room
              </Button>
              {studentBills.length > 0 && (
                <Button size="sm" onClick={() => navigate(`/admin/billing/${studentBills[0].id}`)}>
                  View Bill
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats Grid */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Allotted Room
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-indigo-600">
              {student.roomNo ? `Room ${student.roomNo}` : "Unassigned"}
            </span>
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            {studentRoom ? `${studentRoom.floor} Floor · ${studentRoom.type}` : "No bed active"}
          </span>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Outstanding Due
          </p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-sm font-bold text-amber-500">Rs.</span>
            <span className="font-display text-2xl font-bold text-amber-500">
              <AnimatedCounter value={totalDue} />
            </span>
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            {totalDue > 0 ? "Pending clearance" : "All cleared"}
          </span>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Active Complaints
          </p>
          <div className="mt-2 font-display text-2xl font-bold text-rose-500">
            <AnimatedCounter
              value={studentComplaints.filter((c) => c.status !== "Resolved").length}
            />
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            {studentComplaints.length} total logged
          </span>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Mess Attendance
          </p>
          <div className="mt-2 font-display text-2xl font-bold text-emerald-600">Active</div>
          <span className="text-xs text-slate-400 mt-1 block">Standard Dining Plan</span>
        </Card>
      </section>

      {/* Tabs with Sliding Indicator */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2 dark:border-white/10">
        {["Overview", "Room", "Bills", "Payments", "Complaints"].map((tab) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "text-white"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="studentDetailTabPill"
                  className="absolute inset-0 rounded-xl bg-indigo-600 shadow-sm"
                  transition={{ type: "spring", stiffness: 450, damping: 35 }}
                />
              )}
              <span className="relative z-10">{tab}</span>
              {tab === "Bills" && studentBills.length > 0 && (
                <span className={`relative z-10 ml-1.5 rounded-full px-1.5 py-0.2 text-[10px] ${active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300"}`}>
                  {studentBills.length}
                </span>
              )}
              {tab === "Complaints" && studentComplaints.length > 0 && (
                <span className={`relative z-10 ml-1.5 rounded-full px-1.5 py-0.2 text-[10px] ${active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300"}`}>
                  {studentComplaints.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "Overview" && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Invoices & Mini Chart */}
          <Card className="p-6 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base">Billing Cycles & Payment Health</h3>
              <span className="text-xs text-slate-400 font-semibold">
                {studentBills.length} Invoices Recorded
              </span>
            </div>

            {studentBills.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">
                No billing invoices recorded yet for this resident.
              </p>
            ) : (
              <div className="space-y-3">
                {studentBills.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5"
                  >
                    <div>
                      <span className="font-bold text-sm block">
                        {b.month} Cycle ({b.invoiceNo || b.id})
                      </span>
                      <span className="text-xs text-slate-400">Due: {b.dueDate || "N/A"}</span>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <div>
                        <span className="font-bold text-sm block">
                          Rs. {Number(b.amount || b.total).toLocaleString()}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            b.status === "Paid"
                              ? "text-emerald-600"
                              : b.status === "Overdue"
                                ? "text-rose-600"
                                : "text-amber-600"
                          }`}
                        >
                          ● {b.status}
                        </span>
                      </div>
                      <Link to={`/admin/billing/${b.id}`}>
                        <Button variant="secondary" size="sm">
                          Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Activity Timeline */}
          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-base border-b pb-3">Recent Resident Activity</h3>
            <div className="space-y-4">
              {[
                {
                  title: "Room Allotment Confirmed",
                  desc: student.roomNo
                    ? `Allotted to Room ${student.roomNo}`
                    : "Registration logged",
                  time: "15 Aug 2026",
                  icon: CheckCircle2,
                  color: "text-emerald-600",
                },
                {
                  title: "October Invoicing Dispatched",
                  desc: "Cycle invoice of Rs. 18,500 generated",
                  time: "01 Oct 2026",
                  icon: Receipt,
                  color: "text-indigo-600",
                },
                {
                  title: "Mess Dietary Preferences Saved",
                  desc: "Standard weekly menu enrolled",
                  time: "05 Oct 2026",
                  icon: ShieldCheck,
                  color: "text-blue-600",
                },
              ].map((act, i) => {
                const Icon = act.icon;
                return (
                  <div key={i} className="flex gap-3 text-sm">
                    <Icon className={`${act.color} shrink-0 mt-0.5`} size={18} />
                    <div>
                      <p className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                        {act.title}
                      </p>
                      <p className="text-[11px] text-slate-400">{act.desc}</p>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{act.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Room */}
      {activeTab === "Room" && (
        <Card className="p-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h3 className="font-bold text-lg">Room Allotment Information</h3>
              <p className="text-xs text-slate-400">Assigned housing unit and roommate records.</p>
            </div>
            <Button onClick={() => navigate(`/admin/allotment?studentId=${student.id}`)} size="sm">
              Re-allot / Transfer
            </Button>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-400">Assigned Room:</span>
                <span className="font-bold">{student.roomNo || "Unassigned"}</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-400">Floor Level:</span>
                <span className="font-semibold">{studentRoom?.floor || "First Floor"}</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-400">Room Type:</span>
                <span className="font-semibold">{studentRoom?.type || "Triple Sharing"}</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-400">Bed Allocation:</span>
                <span className="font-semibold">{student.bedNo || "Not allotted"}</span>
              </div>
            </div>

            <div className="rounded-2xl bg-indigo-50/60 p-4 dark:bg-white/5 border border-indigo-100 dark:border-white/5">
              <h4 className="font-bold text-xs uppercase text-slate-500 mb-2">Roommates</h4>
              {roommates.length > 0 ? (
                <div className="space-y-2 text-xs">
                  {roommates.map((roommate) => (
                    <div key={roommate.id} className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 shadow-sm">
                      <b>{roommate.name}</b>
                      <span className="text-slate-400">{roommate.rollNo} · {roommate.bedNo}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-white/70 p-3 text-xs text-slate-500 dark:bg-slate-900/70">
                  No roommates assigned.
                </p>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Tab 3: Bills */}
      {activeTab === "Bills" && (
        <Card className="overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-bold text-base">Invoices & Fees</h3>
            <span className="text-xs font-semibold text-slate-500">
              Outstanding: Rs. {totalDue.toLocaleString()}
            </span>
          </div>
          {studentBills.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">No invoices on file.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {studentBills.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-4 hover:bg-slate-50/50 dark:hover:bg-white/[0.02]"
                >
                  <div>
                    <span className="font-bold text-sm block">
                      {b.month} Cycle - Invoice {b.invoiceNo || b.id}
                    </span>
                    <span className="text-xs text-slate-400">Due: {b.dueDate || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="font-bold text-sm block">
                        Rs. {Number(b.amount || b.total).toLocaleString()}
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          b.status === "Paid"
                            ? "text-emerald-600"
                            : b.status === "Overdue"
                              ? "text-rose-600"
                              : "text-amber-600"
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <Link to={`/admin/billing/${b.id}`}>
                      <Button variant="secondary" size="sm">
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Tab 4: Payments */}
      {activeTab === "Payments" && (
        <Card className="p-6">
          <h3 className="font-bold text-base border-b pb-3 mb-4">Payment Receipts & History</h3>
          <div className="space-y-3">
            {[
              {
                id: "pay-1",
                amount: 18500,
                method: "JazzCash",
                date: "12 Sep 2026",
                ref: "TXN-984321",
                status: "Completed",
              },
              {
                id: "pay-2",
                amount: 18500,
                method: "EasyPaisa",
                date: "10 Aug 2026",
                ref: "TXN-874120",
                status: "Completed",
              },
            ].map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 text-sm"
              >
                <div>
                  <span className="font-bold block">Rs. {p.amount.toLocaleString()}</span>
                  <span className="text-xs text-slate-400">
                    {p.method} · Ref: {p.ref} · {p.date}
                  </span>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 5: Complaints */}
      {activeTab === "Complaints" && (
        <Card className="overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-bold text-base">Resident Complaints</h3>
            <span className="text-xs text-slate-400">
              {studentComplaints.length} logged complaints
            </span>
          </div>
          {studentComplaints.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">
              No complaints filed by this student.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {studentComplaints.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-4 hover:bg-slate-50/50 dark:hover:bg-white/[0.02]"
                >
                  <div>
                    <span className="font-bold text-sm block">{c.title}</span>
                    <span className="text-xs text-slate-400">
                      {c.category} · Priority: {c.priority} · {c.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        c.status === "Resolved"
                          ? "bg-emerald-100 text-emerald-700"
                          : c.status === "Approved"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {c.status}
                    </span>
                    <Link to={`/admin/complaints/${c.id}`}>
                      <Button variant="secondary" size="sm">
                        Open
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

export default StudentDetail;

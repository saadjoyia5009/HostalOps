import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Card, Button, Tabs } from "../../components/ui";
import { PatternBadge } from "../../components/PatternBadge";
import { bills, students } from "../../mock/admin";
import { useComplaints } from "../../store";
const Shell = ({ title, pattern, children }) => (
  <div className="mx-auto max-w-7xl p-5 sm:p-8">
    <header className="mb-6 rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white">
      <p className="text-indigo-100">Admin workspace</p>
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      {pattern && <PatternBadge {...pattern} />}
    </header>
    {children}
  </div>
);
export function Students() {
  return (
    <Shell title="Students">
      <div className="grid gap-3 sm:grid-cols-4">
        {["40 Students", "28 Allotted", "6 Due", "6 Defaulters"].map((x) => (
          <Card className="p-4" key={x}>
            {x}
          </Card>
        ))}
      </div>
      <Card className="mt-5 overflow-auto">
        <table className="w-full">
          {students.map((x) => (
            <tr className="border-b" key={x.id}>
              <td className="p-3">{x.name}</td>
              <td>{x.rollNo}</td>
              <td>A-204</td>
              <td>
                <Link to={`/admin/students/${x.id}`}>View</Link>
              </td>
            </tr>
          ))}
        </table>
      </Card>
    </Shell>
  );
}
export function StudentDetail() {
  return (
    <Shell title="Student Detail">
      <Card className="p-6">
        <h2 className="font-display text-2xl">Ayesha Khan</h2>
        <p>FA2200 · Room A-204 · Bill Rs. 18,500</p>
      </Card>
    </Shell>
  );
}
export { Billing } from "./billing/BillingDashboard";
export { Generate } from "./billing/GenerateBills";
export { AdminBill } from "./billing/AdminBillDetail";
export function AdminComplaints() {
  const { data: complaints } = useComplaints();
  return (
    <Shell title="Complaints" pattern={{ name: "Chain of Responsibility", category: "Behavioral" }}>
      <div className="grid gap-4 lg:grid-cols-4">
        {["New", "In Review", "Approved", "Resolved"].map((s) => (
          <Card className="p-4" key={s}>
            <b>{s}</b>
            {complaints
              .filter((x) => x.status === s)
              .map((x) => (
                <Link key={x.id} to={`/admin/complaints/${x.id}`}>
                  <p className="mt-3 rounded bg-slate-100 p-3 dark:bg-white/5">
                    {x.title}
                    <br />
                    {x.cost > 0 ? `Rs. ${x.cost}` : "Cost TBD"}
                  </p>
                </Link>
              ))}
          </Card>
        ))}
      </div>
    </Shell>
  );
}

function approvalLevel(cost) {
  if (cost <= 5000) return "Supervisor";
  if (cost <= 25000) return "Management";
  return "Committee";
}

export function AdminComplaint() {
  const { id } = useParams();
  const { data: complaints, actions } = useComplaints();
  const complaint = complaints.find((c) => c.id === id) || complaints[0];
  const [cost, setCost] = useState(complaint?.cost ?? 0);
  const [remarks, setRemarks] = useState("");
  const [estimate, setEstimate] = useState("");
  const [refNo, setRefNo] = useState("");
  const [done, setDone] = useState(false);

  if (!complaint)
    return (
      <Shell title="Complaint Detail">
        <p className="p-6">Not found.</p>
      </Shell>
    );

  const level = approvalLevel(Number(cost));

  const approve = async () => {
    await actions.updateComplaintStatus(complaint.id, {
      status: "Approved",
      level,
      cost: Number(cost),
      remark:
        level === "Committee"
          ? `Estimate: Rs.${estimate} | Ref: ${refNo}`
          : remarks || `Approved at ${level} level`,
      by: "Admin",
    });
    setDone(true);
  };

  return (
    <Shell
      title="Complaint Detail"
      pattern={{ name: "Chain of Responsibility", category: "Behavioral" }}
    >
      {done ? (
        <Card className="p-8 text-center">
          <p className="text-2xl font-bold text-emerald-600">✓ Approved</p>
          <p className="mt-2 text-slate-500">
            Complaint advanced to <b>{level}</b> level.
          </p>
          <Link to="/admin/complaints">
            <Button className="mt-5" variant="secondary">
              Back to Board
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-6 space-y-3">
            <h2 className="font-display text-2xl font-bold">{complaint.title}</h2>
            <p className="text-slate-500 text-sm">
              {complaint.category} · {complaint.priority} priority · {complaint.date}
            </p>
            <p className="text-sm">{complaint.description}</p>
            <p className="text-sm font-semibold">
              Student: {complaint.student} · {complaint.roomNo}
            </p>
            <div className="mt-4">
              <p className="text-xs font-bold tracking-wider text-slate-400 mb-1">
                APPROVAL TIMELINE
              </p>
              {["Submitted", "Supervisor", "Management", "Committee", "Resolved"].map((step, i) => {
                const reached = complaint.history.some(
                  (h) =>
                    h.step.toLowerCase().includes(step.toLowerCase()) ||
                    (complaint.status === "Resolved" && step === "Resolved"),
                );
                return (
                  <div key={step} className="flex items-center gap-3 py-1">
                    <span
                      className={`h-3 w-3 rounded-full flex-shrink-0 ${reached ? "bg-indigo-600" : "bg-slate-200"}`}
                    />
                    <span
                      className={`text-sm ${reached ? "font-semibold text-indigo-700" : "text-slate-400"}`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card className="p-6 space-y-4">
            <p className="text-xs font-bold tracking-wider text-slate-400">APPROVAL ACTION</p>
            <div>
              <label className="block text-sm font-semibold mb-1">Estimated Cost (Rs.)</label>
              <input
                type="number"
                className="w-full rounded-xl border p-2 text-sm dark:bg-white/5"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
              <p className="mt-1 text-xs text-indigo-600 font-semibold">
                Routing to: <b>{level}</b>
                {level === "Supervisor" && " — one-click approval (≤ Rs. 5,000)"}
                {level === "Management" && " — remarks required (≤ Rs. 25,000)"}
                {level === "Committee" && " — estimate + reference required (> Rs. 25,000)"}
              </p>
            </div>
            {level !== "Supervisor" && (
              <div>
                <label className="block text-sm font-semibold mb-1">Remarks</label>
                <textarea
                  className="w-full rounded-xl border p-2 text-sm dark:bg-white/5"
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Approval remarks..."
                />
              </div>
            )}
            {level === "Committee" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Estimate Amount (Rs.)</label>
                  <input
                    className="w-full rounded-xl border p-2 text-sm dark:bg-white/5"
                    value={estimate}
                    onChange={(e) => setEstimate(e.target.value)}
                    placeholder="e.g. 30000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Committee Ref No.</label>
                  <input
                    className="w-full rounded-xl border p-2 text-sm dark:bg-white/5"
                    value={refNo}
                    onChange={(e) => setRefNo(e.target.value)}
                    placeholder="e.g. CMT-2024-01"
                  />
                </div>
              </div>
            )}
            <Button
              onClick={approve}
              disabled={
                (level !== "Supervisor" && !remarks.trim()) ||
                (level === "Committee" && (!estimate.trim() || !refNo.trim()))
              }
            >
              Approve at {level} Level
            </Button>
          </Card>
        </div>
      )}
    </Shell>
  );
}
export function Reports() {
  return (
    <Shell title="Reports" pattern={{ name: "Visitor", category: "Behavioral" }}>
      <Tabs tabs={["Occupancy", "Defaulters", "Revenue"]} active="Occupancy" onChange={() => {}} />
      <Card className="mt-5 p-6">71% occupancy · 6 defaulters · Rs. 1.24m revenue</Card>
    </Shell>
  );
}

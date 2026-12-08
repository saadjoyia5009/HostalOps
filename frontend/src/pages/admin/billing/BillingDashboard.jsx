import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CreditCard,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  Search,
  Filter,
  FileText,
  ArrowUpRight,
  ChevronRight,
  PieChart as PieIcon,
  BarChart3,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

import { Button, Card } from "../../../components/ui";
import { useBills as useBillingStore } from "../../../store";

const DONUT_COLORS = ["#10b981", "#f59e0b", "#ef4444"];

export function Billing() {
  const { bills, stats, loading, error, actions } = useBillingStore();

  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      if (search.trim()) {
        const query = search.toLowerCase().trim();
        const matchesStudent = (b.studentName || b.student || "").toLowerCase().includes(query);
        const matchesRoll = (b.rollNo || "").toLowerCase().includes(query);
        const matchesInv = (b.invoiceNo || b.id || "").toLowerCase().includes(query);
        if (!matchesStudent && !matchesRoll && !matchesInv) return false;
      }
      if (selectedMonth !== "All" && b.month !== selectedMonth) {
        return false;
      }
      if (selectedStatus !== "All" && b.status !== selectedStatus) {
        return false;
      }
      return true;
    });
  }, [bills, search, selectedMonth, selectedStatus]);

  // Monthly Billed vs Collected (derived from actual bill months)
  const monthlyData = useMemo(() => {
    const map = {};
    bills.forEach((b) => {
      const m = b.month || "Unknown";
      if (!map[m]) map[m] = { month: m, billed: 0, collected: 0 };
      const amt = Number(b.totalAmount ?? b.amount ?? b.total) || 0;
      map[m].billed += amt;
      if (b.status === "Paid") {
        map[m].collected += amt;
      }
    });
    return Object.values(map);
  }, [bills]);

  // Collection Donut Data
  const collectionData = useMemo(() => {
    return [
      { name: "Collected", value: stats.totalCollected || 0, color: "#10b981" },
      { name: "Pending", value: stats.totalOutstanding || 0, color: "#f59e0b" },
      { name: "Overdue", value: stats.totalOverdue || 0, color: "#ef4444" },
    ];
  }, [stats]);

  const months = useMemo(() => {
    const unique = Array.from(new Set(bills.map((b) => b.month).filter(Boolean)));
    return ["All", ...unique];
  }, [bills]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header Banner */}
      <header className="rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-7 text-white shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Financial Administration
              </span>
            </div>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Billing & Financial Command
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-indigo-100">
              Hostel fee ledger, room rent allocations, dining dues, and automated invoice
              lifecycle.
            </p>
          </div>

          <Link to="/admin/billing/generate">
            <Button className="bg-white text-indigo-700 shadow-glow hover:bg-indigo-50">
              <Plus size={16} className="mr-1.5" /> Generate Invoices
            </Button>
          </Link>
        </div>
      </header>

      {error && (
        <Card className="border-rose-200 bg-rose-50/70 p-4 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle size={18} />
              <span>
                {error?.response?.data?.message || error?.message || "Failed to load billing records from server."}
              </span>
            </div>
            <Button size="sm" variant="secondary" onClick={actions.refresh}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-indigo-500" />
        </div>
      ) : (
        <>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Billed
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Rs. {(stats.totalBilled / 1000).toFixed(0)}k
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{stats.totalInvoices} Invoices Issued</p>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Total Collected
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            Rs. {(stats.totalCollected / 1000).toFixed(0)}k
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{stats.paidCount} Cleared</p>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Outstanding
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600 dark:text-amber-400">
            Rs. {(stats.totalOutstanding / 1000).toFixed(0)}k
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{stats.unpaidCount} Pending</p>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Overdue Dues
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-600 dark:text-rose-400">
            Rs. {(stats.totalOverdue / 1000).toFixed(0)}k
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Past grace period</p>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Defaulters
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-purple-600 dark:text-purple-400">
            {stats.defaulterCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Requires follow-up</p>
        </Card>
      </div>

      {/* Analytics Charts: Collection Donut & Monthly Bar Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Monthly Billed vs Collected Bar Chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 size={18} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Monthly Billed vs Collected
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Invoiced revenue compared against realized collections per billing cycle
              </p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              Rs. {Number(stats.totalCollected).toLocaleString()} Collected
            </span>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(val) => `Rs. ${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(val) => [`Rs. ${Number(val).toLocaleString()}`]}
                  contentStyle={{
                    backgroundColor: "#1e1b4b",
                    borderColor: "#4338ca",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Legend />
                <Bar dataKey="billed" name="Billed Amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collected" name="Collected" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Collection Status Donut */}
        <Card className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2">
              <PieIcon size={18} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Collection Ratio
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Distribution of cleared, pending and overdue balances
            </p>
          </div>

          <div className="relative my-2 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={collectionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {collectionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [`Rs. ${Number(val).toLocaleString()}`]}
                  contentStyle={{
                    backgroundColor: "#1e1b4b",
                    borderColor: "#4338ca",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs text-slate-400">Cleared</span>
              <span className="font-display text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {stats.totalBilled > 0
                  ? Math.round((stats.totalCollected / stats.totalBilled) * 100)
                  : 0}
                %
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-3 text-center dark:border-white/10">
            <div>
              <div className="flex items-center justify-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[11px] text-slate-400">Paid</span>
              </div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Rs. {(stats.totalCollected / 1000).toFixed(0)}k
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span className="text-[11px] text-slate-400">Pending</span>
              </div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Rs. {(stats.totalOutstanding / 1000).toFixed(0)}k
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span className="text-[11px] text-slate-400">Overdue</span>
              </div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Rs. {(stats.totalOverdue / 1000).toFixed(0)}k
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filter and Invoices Table */}
      <Card className="overflow-hidden p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Fee Records & Invoices
            </h2>
            <p className="text-xs text-slate-500">
              Showing {filteredBills.length} of {bills.length} student invoices
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search */}
            <div className="relative">
              <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student or invoice..."
                className="rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            {/* Month Filter */}
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none transition dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  {m === "All" ? "All Months" : m}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none transition dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 text-xs uppercase tracking-wider text-slate-400 dark:border-white/10">
              <tr>
                <th className="py-3 px-3">Invoice #</th>
                <th className="py-3 px-3">Student & Roll No</th>
                <th className="py-3 px-3">Room</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-sm text-slate-400">
                    No billing invoices found matching the current filters.
                  </td>
                </tr>
              ) : (
                filteredBills.slice(0, 50).map((bill) => {
                  const isPaid = bill.status === "Paid";
                  const isOverdue = bill.status === "Overdue";

                  return (
                    <tr
                      key={bill.id}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-white/5"
                    >
                      <td className="py-3.5 px-3 font-semibold text-slate-900 dark:text-white">
                        {bill.invoiceNo || bill.id}
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {bill.studentName || bill.student}
                        </p>
                        <p className="text-xs text-slate-400">{bill.rollNo || "—"}</p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                        {bill.roomNo || "—"}
                      </td>
                      <td className="py-3.5 px-3 font-display font-bold text-slate-900 dark:text-white">
                        Rs. {Number(bill.totalAmount ?? bill.amount ?? 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : isOverdue
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isPaid ? "bg-emerald-500" : isOverdue ? "bg-rose-500" : "bg-amber-500"
                            }`}
                          />
                          {bill.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <Link
                          to={`/admin/billing/${bill.id}`}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/40"
                        >
                          Inspect <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
        </>
      )}
    </div>
  );
}

export default Billing;

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Building,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Users,
  CheckCircle,
  Clock,
  Layers,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { Card, Button } from "../../components/ui";
import { useReports } from "../../store";

const REPORT_TYPES = [
  { id: "Occupancy", label: "Occupancy Report", icon: Building },
  { id: "Defaulters", label: "Defaulters Report", icon: AlertTriangle },
  { id: "Revenue", label: "Revenue & Ledger", icon: TrendingUp },
];

const DATE_RANGES = ["This Month", "Last 3 Months", "Semester", "Year to Date"];

export function Reports() {
  const [activeTab, setActiveTab] = useState("Occupancy");
  const [selectedRange, setSelectedRange] = useState("This Month");
  const { reports, loading } = useReports();

  const occupancy = reports?.occupancy || {
    totalRooms: 0,
    totalBeds: 0,
    occupiedBeds: 0,
    vacantBeds: 0,
    maintenanceBeds: 0,
    occupancyRate: 0,
    chartData: [],
    rows: [],
  };

  const defaulters = reports?.defaulters || {
    totalOverdueAmount: 0,
    count: 0,
    studentCount: 0,
    chartData: [],
    rows: [],
  };

  const revenue = reports?.revenue || {
    totalBilled: 0,
    collected: 0,
    pending: 0,
    overdue: 0,
    collectionRate: 0,
    chartData: [],
    rows: [],
  };

  // CSV Export
  const handleExportCSV = () => {
    let filename = `${activeTab.toLowerCase()}-report.csv`;
    let csvContent = "";

    if (activeTab === "Occupancy") {
      const headers = ["Room No", "Floor", "Type", "Beds", "Status", "Monthly Rent"];
      const lines = occupancy.rows.map((r) =>
        [r.roomNo, r.floor, r.type, r.beds, r.status, r.rent].join(","),
      );
      csvContent = [headers.join(","), ...lines].join("\n");
    } else if (activeTab === "Defaulters") {
      const headers = [
        "Invoice",
        "Student",
        "Roll No",
        "Room No",
        "Month",
        "Overdue Amount",
        "Due Date",
        "Estimated Penalty",
      ];
      const lines = defaulters.rows.map((r) =>
        [
          r.invoiceNo,
          `"${r.student}"`,
          r.rollNo,
          r.roomNo,
          r.month,
          r.amount,
          r.dueDate,
          r.penalty,
        ].join(","),
      );
      csvContent = [headers.join(","), ...lines].join("\n");
    } else {
      const headers = ["Invoice ID", "Student", "Month", "Amount", "Status", "Category"];
      const lines = revenue.rows.map((r) =>
        [r.id, `"${r.student}"`, r.month, r.amount, r.status, r.type].join(","),
      );
      csvContent = [headers.join(","), ...lines].join("\n");
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // PDF Export
  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8 print:p-0">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-report, #printable-report * {
            visibility: visible;
          }
          #printable-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header */}
      <header className="no-print rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-7 text-white shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Analytics & Intelligence
              </span>
            </div>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Hostel Reports & Audits
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-indigo-100">
              Aggregated analytics across room hierarchies and billing
              ledgers.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={handleExportCSV}
              className="bg-white/10 text-white backdrop-blur hover:bg-white/20 border border-white/20"
            >
              <Download size={15} className="mr-1.5" /> Export CSV
            </Button>
            <Button
              onClick={handlePrintPDF}
              className="bg-white text-indigo-700 shadow-glow hover:bg-indigo-50"
            >
              <Printer size={15} className="mr-1.5" /> Print PDF
            </Button>
          </div>
        </div>
      </header>

      {/* Controls Bar */}
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Type Switcher with sliding indicator */}
        <div className="relative flex rounded-2xl bg-slate-100 p-1.5 dark:bg-white/5">
          {REPORT_TYPES.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "text-indigo-600 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabBadge"
                    className="absolute inset-0 rounded-xl bg-white shadow-soft dark:bg-white/10"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  />
                )}
                <Icon size={14} className="relative z-10" />
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Date-range chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <Calendar size={14} className="mr-1 text-slate-400" />
          {DATE_RANGES.map((range) => {
            const isSelected = selectedRange === range;
            return (
              <button
                key={range}
                onClick={() => setSelectedRange(range)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  isSelected
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                }`}
              >
                {range}
              </button>
            );
          })}
        </div>
      </div>

      {/* Report Container (printable target) */}
      <div id="printable-report" className="space-y-6">
        <AnimatePresence mode="wait">
          {activeTab === "Occupancy" && (
            <motion.div
              key="occupancy-report"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Stat Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Total Capacity
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {occupancy.totalBeds} Beds
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {occupancy.totalRooms} Rooms configured
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Occupancy Rate
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    {occupancy.occupancyRate}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {occupancy.occupiedBeds} Beds occupied
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Vacant Beds
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {occupancy.vacantBeds} Beds
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Ready for allotment</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Under Maintenance
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {occupancy.maintenanceBeds} Beds
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Pending repair approvals</p>
                </Card>
              </div>

              {/* Chart */}
              <Card className="p-6">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Bed Occupancy by Floor
                </h3>
                <p className="text-xs text-slate-500">
                  Occupied vs vacant bed distribution across hostel levels
                </p>
                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={occupancy.chartData} barSize={26}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="floor" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1e1b4b",
                          borderColor: "#4338ca",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="occupied"
                        name="Occupied Beds"
                        fill="#6366f1"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="vacant"
                        name="Vacant Beds"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Data Table */}
              <Card className="overflow-hidden p-6">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/10">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Room Hierarchy Inventory
                    </h3>
                    <p className="text-xs text-slate-500">Traversed by OccupancyReportVisitor</p>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    {occupancy.rows.length} Rooms
                  </span>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200/80 text-xs uppercase tracking-wider text-slate-400 dark:border-white/10">
                      <tr>
                        <th className="py-2.5 px-3">Room</th>
                        <th className="py-2.5 px-3">Floor</th>
                        <th className="py-2.5 px-3">Type</th>
                        <th className="py-2.5 px-3">Beds</th>
                        <th className="py-2.5 px-3">Rent</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {occupancy.rows.slice(0, 12).map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-white/5">
                          <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                            {r.roomNo}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                            {r.floor}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                            {r.type}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                            {r.beds}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                            Rs. {Number(r.rent).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                                r.status === "Occupied"
                                  ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                                  : r.status === "Booked"
                                    ? "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300"
                                    : r.status === "Maintenance"
                                      ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === "Defaulters" && (
            <motion.div
              key="defaulters-report"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Stat Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Total Overdue
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-rose-600 dark:text-rose-400">
                    Rs. {(defaulters.totalOverdueAmount / 1000).toFixed(1)}k
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Uncollected arrears</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Defaulter Invoices
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {defaulters.count}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Past grace period</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Distinct Students
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {defaulters.studentCount}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Subject to notice block</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    Late Fee Accrual
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-purple-600 dark:text-purple-400">
                    Rs. {Math.round(defaulters.totalOverdueAmount * 0.05).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Estimated 5% penalty</p>
                </Card>
              </div>

              {/* Chart */}
              <Card className="p-6">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Top Outstanding Balances by Student
                </h3>
                <p className="text-xs text-slate-500">
                  Highest unpaid balances accumulated across cycles
                </p>
                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={defaulters.chartData} barSize={32}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="student" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        formatter={(val) => [
                          `Rs. ${Number(val).toLocaleString()}`,
                          "Overdue Amount",
                        ]}
                        contentStyle={{
                          backgroundColor: "#1e1b4b",
                          borderColor: "#4338ca",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                      />
                      <Bar dataKey="amount" fill="#ef4444" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Data Table */}
              <Card className="overflow-hidden p-6">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/10">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Defaulters Ledger
                    </h3>
                    <p className="text-xs text-slate-500">Traversed by DefaulterReportVisitor</p>
                  </div>
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
                    {defaulters.rows.length} Overdue Records
                  </span>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200/80 text-xs uppercase tracking-wider text-slate-400 dark:border-white/10">
                      <tr>
                        <th className="py-2.5 px-3">Invoice</th>
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3">Roll No</th>
                        <th className="py-2.5 px-3">Room</th>
                        <th className="py-2.5 px-3">Cycle</th>
                        <th className="py-2.5 px-3">Overdue</th>
                        <th className="py-2.5 px-3">Late Fee (5%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {defaulters.rows.map((d, i) => (
                        <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-white/5">
                          <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                            {d.invoiceNo}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                            {d.student}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-500">{d.rollNo}</td>
                          <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                            {d.roomNo}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                            {d.month}
                          </td>
                          <td className="py-2.5 px-3 font-display font-bold text-rose-600 dark:text-rose-400">
                            Rs. {Number(d.amount).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-amber-600 dark:text-amber-400">
                            +Rs. {d.penalty}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === "Revenue" && (
            <motion.div
              key="revenue-report"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Stat Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Total Invoiced
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    Rs. {(revenue.totalBilled / 1000).toFixed(0)}k
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Cumulative billings</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Total Collected
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    Rs. {(revenue.collected / 1000).toFixed(0)}k
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {revenue.collectionRate}% Collection Rate
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Pending Invoices
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-amber-600 dark:text-amber-400">
                    Rs. {(revenue.pending / 1000).toFixed(0)}k
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Awaiting clearance</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Overdue Receivables
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-rose-600 dark:text-rose-400">
                    Rs. {(revenue.overdue / 1000).toFixed(0)}k
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Requires follow-up</p>
                </Card>
              </div>

              {/* Chart */}
              <Card className="p-6">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Monthly Billing vs Collection Performance
                </h3>
                <p className="text-xs text-slate-500">
                  Billed amount vs realized collections across months
                </p>
                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenue.chartData}>
                      <defs>
                        <linearGradient id="colorBilled" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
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
                      <Area
                        type="monotone"
                        dataKey="billed"
                        name="Total Billed"
                        stroke="#6366f1"
                        fillOpacity={1}
                        fill="url(#colorBilled)"
                      />
                      <Area
                        type="monotone"
                        dataKey="collected"
                        name="Collected"
                        stroke="#10b981"
                        fillOpacity={1}
                        fill="url(#colorCollected)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Data Table */}
              <Card className="overflow-hidden p-6">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/10">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Invoice Ledger Audit
                    </h3>
                    <p className="text-xs text-slate-500">Traversed by RevenueVisitor</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                    {revenue.rows.length} Ledger Entries
                  </span>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200/80 text-xs uppercase tracking-wider text-slate-400 dark:border-white/10">
                      <tr>
                        <th className="py-2.5 px-3">Invoice</th>
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3">Cycle</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {revenue.rows.slice(0, 15).map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-white/5">
                          <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                            {r.id}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                            {r.student}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                            {r.month}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-500">{r.type}</td>
                          <td className="py-2.5 px-3 font-display font-bold text-slate-900 dark:text-white">
                            Rs. {Number(r.amount).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                                r.status === "Paid"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                  : r.status === "Overdue"
                                    ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                                    : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default Reports;

import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BedDouble,
  Building2,
  Users,
  CreditCard,
  MessageSquare,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Calendar,
  Clock,
  Send,
  Plus,
} from "lucide-react";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import toast from "react-hot-toast";

import { Button, Card, AnimatedCounter } from "../../components/ui";
import { AdminPageHeader } from "../../components/layout/AdminPageHeader";
import { useRooms, useBills, useComplaints, useAudit } from "../../store";
import { fadeUp, stagger } from "../../lib/motion";

const Shell = ({ title, children, loading = false }) => {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <AdminPageHeader
        eyebrow="Hostel Management Control Centre"
        title={title}
        description="Live operational metrics, occupancy breakdown, financial health, and activity logs."
        media={
          <img
            src="/images/common-area.webp"
            alt="Hostel Campus"
            className="hidden h-14 w-20 shrink-0 rounded-2xl border border-white/25 object-cover shadow-md sm:block"
          />
        }
        actions={
          <>
            <Link to="/admin/allotment">
              <Button className="bg-white text-indigo-700 hover:bg-white/90 shadow-md">
                + Allot Room
              </Button>
            </Link>
            <Link to="/admin/billing/generate">
              <Button
                variant="secondary"
                className="border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                Generate Bills
              </Button>
            </Link>
          </>
        }
      />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((x) => (
            <div key={x} className="h-36 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />
          ))}
        </div>
      ) : (
        children
      )}
    </div>
  );
};

// Mini SVG Sparkline Component
function Sparkline({ points, color = "#6366f1" }) {
  const width = 80;
  const height = 24;
  if (!points || points.length === 0) return null;
  if (points.length === 1) {
    return (
      <svg width={width} height={height} className="overflow-visible">
        <line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const step = width / (points.length - 1);

  const path = points
    .map((p, i) => {
      const x = i * step;
      const y = height - ((p - min) / range) * (height - 4) - 2;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} className="overflow-visible">
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// Custom Recharts Tooltip
const CustomTooltip = ({ active, payload, label, prefix = "", suffix = "" }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-[#111832]/95 text-xs">
        <p className="font-bold text-slate-700 dark:text-slate-200">{label}</p>
        <p className="font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
          {prefix}
          {Number(payload[0].value).toLocaleString()}
          {suffix}
        </p>
      </div>
    );
  }
  return null;
};

export function AdminDashboard() {
  const { rooms, stats: roomStats, floors, loading: roomsLoading } = useRooms();
  const { bills, stats: billStats, loading: billsLoading } = useBills();
  const { data: complaints, loading: complaintsLoading } = useComplaints();
  const { data: auditLogs, loading: auditLoading } = useAudit();
  const navigate = useNavigate();

  // 1. KPI Calculations (Live)
  const totalBeds = useMemo(() => {
    return rooms.reduce((sum, r) => sum + (Number(r.beds) || 1), 0);
  }, [rooms]);

  const occupiedBeds = useMemo(() => {
    return rooms
      .filter((r) => r.status === "Occupied" || r.status === "Booked")
      .reduce((sum, r) => sum + (Number(r.beds) || 1), 0);
  }, [rooms]);

  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const pendingComplaints = useMemo(() => {
    return complaints.filter((c) => c.status !== "Resolved").length;
  }, [complaints]);

  const defaultersList = useMemo(() => {
    return bills.filter((b) => b.status === "Overdue");
  }, [bills]);

  // 2. Charts Data
  // Floor occupancy data
  const floorChartData = useMemo(() => {
    const data = {};
    floors.forEach((f) => {
      data[f] = { floor: `${f} Floor`, occupied: 0, vacant: 0 };
    });
    rooms.forEach((r) => {
      const f = r.floor || "Ground";
      if (!data[f]) data[f] = { floor: `${f} Floor`, occupied: 0, vacant: 0 };
      if (r.status === "Occupied" || r.status === "Booked") {
        data[f].occupied += Number(r.beds) || 1;
      } else {
        data[f].vacant += Number(r.beds) || 1;
      }
    });
    return Object.values(data);
  }, [rooms, floors]);

  // Revenue trend — only current month's real data (no historical endpoint available)
  const revenueChartData = useMemo(() => {
    const now = new Date();
    const monthLabel = now.toLocaleString("default", { month: "short" });
    return [
      { month: monthLabel, amount: billStats.totalBilled || 0 },
    ];
  }, [billStats.totalBilled]);

  // Complaint category donut
  const complaintChartData = useMemo(() => {
    const catCounts = {};
    complaints.forEach((c) => {
      const cat = c.category || "General";
      catCounts[cat] = (catCounts[cat] || 0) + 1;
    });
    const colors = ["#6366f1", "#06b6d4", "#f59e0b", "#ec4899", "#10b981"];
    return Object.keys(catCounts).map((cat, i) => ({
      name: cat,
      value: catCounts[cat],
      color: colors[i % colors.length],
    }));
  }, [complaints]);

  // 5 KPI Cards Config
  const kpiCards = [
    {
      title: "Total Capacity",
      value: totalBeds,
      suffix: " Beds",
      trend: "Live from rooms",
      trendUp: true,
      icon: BedDouble,
      iconBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
      accent: "text-indigo-600 dark:text-indigo-400",
    },
    {
      title: "Occupancy Rate",
      value: occupancyRate,
      suffix: "%",
      trend: "Live from rooms",
      trendUp: true,
      icon: Building2,
      iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
      accent: "text-emerald-600 dark:text-emerald-400",
      progress: occupancyRate,
    },
    {
      title: "Monthly Revenue",
      value: billStats.collected,
      prefix: "Rs. ",
      trend: "Paid bills total",
      trendUp: true,
      icon: CreditCard,
      iconBg: "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400",
      accent: "text-cyan-600 dark:text-cyan-400",
    },
    {
      title: "Active Complaints",
      value: pendingComplaints,
      trend: "Unresolved count",
      trendUp: false,
      icon: MessageSquare,
      iconBg: "bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400",
      accent: "text-rose-500 dark:text-rose-400",
    },
    {
      title: "Defaulters",
      value: defaultersList.length,
      trend: "Action required",
      trendUp: false,
      icon: AlertTriangle,
      iconBg: "bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400",
      accent: "text-amber-500 dark:text-amber-400",
    },
  ];

  const isLoading = roomsLoading || billsLoading || complaintsLoading || auditLoading;

  return (
    <Shell
      title="Hostel Dashboard"
      loading={isLoading}
    >
      {/* 5 KPI Cards Grid with Icon Badges & Progress */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.22, ease: "easeOut" }}
              whileHover={{ y: -3 }}
            >
              <Card className="flex h-full flex-col justify-between p-5 transition-shadow hover:shadow-lg">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {kpi.title}
                    </p>
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${kpi.iconBg}`}
                    >
                      <Icon size={16} />
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    {kpi.prefix && (
                      <span className={`text-base font-bold ${kpi.accent}`}>{kpi.prefix}</span>
                    )}
                    <span className={`font-display text-2xl font-bold ${kpi.accent}`}>
                      <AnimatedCounter value={kpi.value} />
                    </span>
                    {kpi.suffix && (
                      <span className="text-sm font-semibold text-slate-500">{kpi.suffix}</span>
                    )}
                  </div>
                  {typeof kpi.progress === "number" && (
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, Math.max(0, kpi.progress))}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                      />
                    </div>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 dark:border-white/5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      kpi.trendUp
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                    }`}
                  >
                    <TrendingUp size={11} className={!kpi.trendUp ? "rotate-180" : ""} />
                    {kpi.trend}
                  </span>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </section>

      {/* Main Charts Row */}
      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Revenue Bar Chart (Current Period Only) */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-lg">Financial Performance & Revenue</h2>
              <p className="text-xs text-slate-400">
                Current period billing totals (historical monthly trend not available)
              </p>
            </div>
            <Link to="/admin/billing" className="text-xs font-bold text-indigo-600 hover:underline">
              View Billing →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={revenueChartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(val) => `Rs.${val / 1000}k`}
                />
                <Tooltip content={<CustomTooltip prefix="Rs. " />} />
                <Bar dataKey="amount" fill="url(#revenueBarGrad)" radius={[8, 8, 0, 0]} maxBarSize={72} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Complaints Category Donut */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-base">Complaints Breakdown</h2>
            <Link
              to="/admin/complaints"
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              Board →
            </Link>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={complaintChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {complaintChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {complaintChartData.map((c) => (
              <div key={c.name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                <span className="text-slate-600 dark:text-slate-300 truncate">
                  {c.name}: <b>{c.value}</b>
                </span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Second Row: Occupancy Bar Chart & Recent Activity Feed */}
      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Floor Occupancy Bar Chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-lg">Floor Occupancy vs Vacancy</h2>
              <p className="text-xs text-slate-400">Bed utilization across hostel floors</p>
            </div>
            <Link
              to="/admin/room-map"
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              Room Map →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={floorChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="floor" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip content={<CustomTooltip suffix=" beds" />} />
                <Bar dataKey="occupied" name="Occupied Beds" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="vacant" name="Vacant Beds" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Activity Feed (From Audit Log) */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b pb-3 mb-3">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Clock size={16} className="text-indigo-600" /> Recent Activity Feed
              </h2>
            </div>
            <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-3">
              {auditLogs.slice(0, 5).length > 0 ? (
                auditLogs.slice(0, 5).map((log) => (
                  <motion.div
                    key={log.id}
                    variants={fadeUp}
                    className="rounded-xl bg-slate-50 p-2.5 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5"
                  >
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {log.text}
                    </p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {log.timestamp} · By {log.by || "Admin"}
                    </span>
                  </motion.div>
                ))
              ) : (
                <p className="py-4 text-center text-xs text-slate-400">No recent activity.</p>
              )}
            </motion.div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex gap-2">
            <Link to="/admin/notices" className="flex-1">
              <Button variant="secondary" size="sm" className="w-full text-xs">
                Post Notice
              </Button>
            </Link>
            <Link to="/admin/allotment" className="flex-1">
              <Button size="sm" className="w-full text-xs">
                Next Bed Allot
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Third Row: Defaulters Table */}
      <section className="mt-6">
        <Card className="overflow-hidden">
          <div className="p-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-lg flex items-center gap-2 text-rose-600">
                <AlertTriangle size={18} /> Overdue Billing Defaulters
              </h2>
              <p className="text-xs text-slate-400">
                Residents with unpaid balances past due date requiring follow-up
              </p>
            </div>
            <Link to="/admin/billing">
              <Button variant="secondary" size="sm">
                View All Invoices
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50 font-bold text-slate-500 dark:bg-white/5 text-xs">
                  <th className="p-4">Resident</th>
                  <th className="p-4">Roll Number</th>
                  <th className="p-4">Room</th>
                  <th className="p-4">Cycle</th>
                  <th className="p-4">Overdue Balance</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {defaultersList.length > 0 ? (
                  defaultersList.slice(0, 5).map((d) => (
                    <tr key={d.id} className="hover:bg-rose-50/20 dark:hover:bg-rose-950/10">
                      <td className="p-4 font-semibold">{d.student || d.studentName || "—"}</td>
                      <td className="p-4 text-xs font-mono">{d.rollNo || "—"}</td>
                      <td className="p-4 font-medium">
                        {d.roomNo ? `Room ${d.roomNo}` : "—"}
                      </td>
                      <td className="p-4 text-xs text-slate-500">{d.month || "—"}</td>
                      <td className="p-4 font-bold text-rose-600">
                        Rs. {Number(d.amount || d.total || 0).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                          Overdue
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            toast.success(`Payment reminder sent to ${d.student || d.studentName}`)
                          }
                          className="text-xs"
                        >
                          <Send size={12} className="mr-1 inline" /> Send Reminder
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-sm text-slate-400">
                      No overdue bills found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </Shell>
  );
}

export default AdminDashboard;

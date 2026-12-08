import { Link } from "react-router-dom";
import { Bell, BedDouble, CreditCard, MessageSquare, Utensils } from "lucide-react";
import { motion } from "framer-motion";
import { Button, Card, AnimatedCounter, Badge } from "../../components/ui";
import { SmartImage } from "../../components/ui/SmartImage";
import { getRoomImage } from "../../lib/roomImages";
import { useDesktopTilt } from "../../lib/useDesktopTilt";
import { useAuth } from "../../context/AuthContext";
import { useRoomRequests, useBills, useComplaints, useNotifications, useNotices } from "../../store";

const Stat = ({ icon: Icon, label, value, accent, prefix }) => (
  <motion.div whileHover={{ y: -3, scale: 1.01 }} transition={{ duration: 0.2 }}>
    <Card className="p-5 transition-shadow hover:shadow-lg">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10">
        <Icon className={accent} size={20} />
      </div>
      <p className="mt-3.5 text-sm text-slate-500">{label}</p>
      <div className="mt-1 flex items-baseline gap-1">
        {prefix && <span className={`text-sm font-bold ${accent}`}>{prefix}</span>}
        <AnimatedCounter value={value} className={`font-display text-2xl font-bold`} />
      </div>
    </Card>
  </motion.div>
);

export function StudentDashboard() {
  const { user } = useAuth();
  const { room, loading: roomLoading } = useRoomRequests();
  const { summary, bills } = useBills();
  const { data: complaints } = useComplaints();
  const { unreadCount } = useNotifications();
  const roomTilt = useDesktopTilt(4);
  const { notices } = useNotices();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const activeComplaints = (complaints || []).filter((c) => c.status !== "Resolved").length;
  const latestComplaint = (complaints || [])[0] || null;
  const latestNotices = (notices || []).slice(0, 3);

  const billDue = summary.due + summary.overdue;
  const currentMonth = new Date().toISOString().slice(0, 7);
  const firstInvoice = (bills || []).find((bill) => bill.month === currentMonth) || (bills || [])[0];
  const bedCount =
    room?.type === "Single" ? 1 : room?.type === "Double" ? 2 : room?.type === "Triple" ? 3 : 0;

  if (roomLoading)
    return (
      <div className="grid gap-5 p-5 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />
        ))}
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl p-5 sm:p-8">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 p-7 text-white"
      >
        <p className="text-indigo-100">
          {greeting}, {user?.name || "Student"}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold">
          Everything is right where you need it.
        </h1>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-white/20 px-3 py-1">
            {room ? `Room ${room.number} · ${room.type}` : "No Room Allotted"}
          </span>
          {room?.bedNo && <span className="rounded-full bg-white/20 px-3 py-1">{room.bedNo}</span>}
        </div>
      </motion.header>

      {/* KPI Cards — all computed live from stores */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={BedDouble} label="My Room" value={room?.number || "—"} accent="text-indigo-600" />
        <Stat
          icon={CreditCard}
          label="Bill Due"
          value={billDue.toLocaleString()}
          prefix="Rs."
          accent="text-amber-500"
        />
        <Stat
          icon={MessageSquare}
          label="Active Complaints"
          value={String(activeComplaints)}
          accent="text-rose-500"
        />
        <Stat
          icon={Bell}
          label="Unread Notices"
          value={String(unreadCount)}
          accent="text-cyan-500"
        />
      </section>

      {firstInvoice && (
        <section className="mt-6 rounded-3xl border border-indigo-200 bg-indigo-50/70 p-6 dark:border-indigo-500/30 dark:bg-indigo-950/20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">Your current monthly invoice</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">Rs. {Number(firstInvoice.totalAmount).toLocaleString()}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{firstInvoice.month} · Due {firstInvoice.dueDate} · <b>{firstInvoice.status}</b></p>
            </div>
            <Link to={`/student/bills/${firstInvoice.id}`}><Button>View invoice</Button></Link>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {(firstInvoice.items || []).map((item) => (
              <div key={`${item.category}-${item.name}`} className="rounded-xl bg-white/75 p-3 text-sm dark:bg-white/5">
                <p className="text-slate-500">{item.name}</p>
                <b className="text-slate-900 dark:text-white">Rs. {Number(item.amount).toLocaleString()}</b>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-6 grid gap-5 lg:grid-cols-3">
        <div
          className="lg:col-span-2"
          style={roomTilt.enabled ? { perspective: 1000 } : undefined}
        >
          <motion.div
            style={roomTilt.tiltStyle}
            {...roomTilt.handlers}
            className="h-full"
          >
            <Card className="group h-full overflow-hidden transition-shadow hover:shadow-lg">
              <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-slate-100 dark:bg-slate-900/60">
                <SmartImage
                  src={getRoomImage(room?.type)}
                  alt={`${room?.type || "Hostel"} room`}
                  width="800"
                  height="450"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  overlay
                />
                {room && (
                  <span className="absolute bottom-3 left-4 rounded-full bg-slate-900/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                    Room {room.number} · {room.type}
                  </span>
                )}
              </div>
              <div className="p-6">
                <h2 className="font-display text-xl font-bold">My Room</h2>
                {room ? (
                  <>
                    <div className="mt-4">
                      <p className="mb-2 text-xs text-slate-400 uppercase font-bold tracking-wider">
                        Bed Layout — {room.type} Room
                      </p>
                      <div
                        className={`grid gap-2 ${bedCount === 1 ? "grid-cols-1 max-w-[100px]" : bedCount === 2 ? "grid-cols-2 max-w-[200px]" : "grid-cols-3 max-w-xs"}`}
                      >
                        {Array.from({ length: bedCount }, (_, i) => {
                          const bedStr = String(room.bedNo || "");
                          const letter = String.fromCharCode(65 + i);
                          const isMe =
                            bedStr === String(i + 1) ||
                            bedStr.endsWith(`0${i + 1}`) ||
                            bedStr.endsWith(` ${i + 1}`) ||
                            bedStr.endsWith(`-${letter}`);
                          return (
                            <div
                              key={i}
                              className={`rounded-lg p-2 text-xs text-center font-semibold ${isMe ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-white/5"}`}
                            >
                              {isMe ? "You" : `Bed ${i + 1}`}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-slate-500">
                      Roommates:{" "}
                      {room.roommates?.length
                        ? room.roommates.map((r) => r.name).join(" · ")
                        : "None assigned"}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    You have not been allotted a room yet.
                  </p>
                )}
              </div>
            </Card>
          </motion.div>
        </div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <Card className="flex h-full flex-col justify-between p-6 transition-shadow hover:shadow-lg">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold">Latest Complaint</h2>
                {latestComplaint?.priority && (
                  <Badge
                    tone={
                      latestComplaint.priority === "High" || latestComplaint.priority === "Urgent"
                        ? "danger"
                        : latestComplaint.priority === "Medium"
                          ? "warn"
                          : "info"
                    }
                  >
                    {latestComplaint.priority}
                  </Badge>
                )}
              </div>
              <p className="mt-4 font-semibold">
                {latestComplaint ? latestComplaint.title : "No active complaints"}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="text-indigo-600 dark:text-indigo-400">
                  ● {latestComplaint ? latestComplaint.status : "All clear"}
                </span>
                {latestComplaint?.createdAt && (
                  <span className="text-xs text-slate-400">
                    · {String(latestComplaint.createdAt).slice(0, 10)}
                  </span>
                )}
              </div>
            </div>
            <Link
              to="/student/complaints"
              className="mt-4 inline-block text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View all →
            </Link>
          </Card>
        </motion.div>

        <Card className="overflow-hidden lg:col-span-3">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                <h2 className="font-display text-xl font-bold">Latest Notices</h2>
                {latestNotices.length > 0 && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {latestNotices.length} recent
                  </span>
                )}
              </div>
              <Link
                to="/student/notifications"
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View all →
              </Link>
            </div>
            {latestNotices.length === 0 ? (
              <p className="py-3 text-sm text-slate-500">No recent notices.</p>
            ) : (
              <div className="mt-2 divide-y divide-slate-100 dark:divide-white/10">
                {latestNotices.map((n) => (
                  <div className="py-3" key={n.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">
                          {n.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="rounded-full bg-violet-50 px-2 py-0.5 font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                          {n.tag || "Notice"}
                        </span>
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                          {n.target || "All Residents"}
                        </span>
                        <span className="text-slate-400">{n.date}</span>
                      </div>
                    </div>
                    {n.content && (
                      <p className="mt-1 pl-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {n.content}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-4">
        {[
          [CreditCard, "Pay Bill", "/student/bills"],
          [MessageSquare, "New Complaint", "/student/complaints"],
          [BedDouble, "Request Room", "/student/room-request"],
          [Utensils, "View Menu", "/student/mess"],
        ].map(([Icon, label, path], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: i * 0.05 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link to={path} className="block">
              <Card className="flex items-center gap-3 p-4 transition-shadow hover:shadow-md">
                <Icon className="text-indigo-600" />
                <span className="font-semibold">{label}</span>
              </Card>
            </Link>
          </motion.div>
        ))}
      </section>
    </div>
  );
}

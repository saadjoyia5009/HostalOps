import { useEffect, useState } from "react";
import { Bell, Command, LogOut, Menu, Search, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Logo, ThemeToggle } from "../ui";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../store";
export function AppShell({ nav, children, admin }) {
  const [compact, setCompact] = useState(false),
    [palette, setPalette] = useState(false),
    [query, setQuery] = useState(""),
    [notifications, setNotifications] = useState(false),
    [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth(),
    loc = useLocation(),
    go = useNavigate();
  const { data: notifData, unreadCount } = useNotifications();
  const items = nav.filter((x) => x.label.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => {
    const key = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPalette(true);
      }
      if (e.key === "Escape") {
        setPalette(false);
        setNotifications(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [loc.pathname]);

  const mobileNav = admin
    ? nav.slice(0, 5)
    : [
        nav.find((x) => x.path === "/student/dashboard"),
        nav.find((x) => x.path === "/student/my-room"),
        nav.find((x) => x.path === "/student/bills"),
        nav.find((x) => x.path === "/student/complaints"),
        nav.find((x) => x.path === "/student/profile"),
      ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1020]">
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white p-4 shadow-2xl transition-transform duration-300 dark:border-white/10 dark:bg-[#111832] lg:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>
        <nav className="space-y-1">
          {nav.map((x) => {
            const I = x.icon,
              active = loc.pathname.startsWith(x.path);
            return (
              <Link
                key={x.path}
                to={x.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${active ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"}`}
              >
                <I size={18} />
                {x.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200/70 bg-white/70 p-3 backdrop-blur-xl transition-all dark:border-white/10 dark:bg-[#111832]/80 lg:flex lg:flex-col ${compact ? "w-20" : "w-64"}`}
      >
        <button onClick={() => setCompact(!compact)} className="mb-7">
          <Logo />
        </button>
        <nav className="space-y-1">
          {nav.map((x) => {
            const I = x.icon,
              active = loc.pathname.startsWith(x.path);
            return (
              <Link
                title={x.label}
                key={x.path}
                to={x.path}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${active ? "bg-indigo-600 text-white" : "text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"}`}
              >
                <I size={18} />
                {!compact && x.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/70 px-5 backdrop-blur-xl dark:border-white/10 dark:bg-[#111832]/80 lg:ml-64">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-xl p-1.5 hover:bg-slate-100 lg:hidden dark:hover:bg-white/10"
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <span className="text-sm text-slate-500">
            Workspace / {nav.find((x) => loc.pathname.startsWith(x.path))?.label || "Overview"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPalette(true)}
            className="hidden rounded-xl border px-3 py-2 text-sm text-slate-500 sm:flex"
          >
            <Command size={16} /> <span className="ml-2">Search</span>
          </button>
          <button
            aria-label="Notifications"
            onClick={() => setNotifications(!notifications)}
            className="relative rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm">
                {unreadCount}
              </span>
            )}
          </button>
          <ThemeToggle />

          {/* Profile User Avatar Button */}
          <Link
            to={admin ? "/admin/settings" : "/student/profile"}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-100 dark:hover:bg-white/10 transition"
            title="Profile & Settings"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user?.name || "Profile"}
                className="h-8 w-8 rounded-xl object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-xs font-bold text-white shadow-sm">
                {user?.name?.[0] || (admin ? "A" : "S")}
              </div>
            )}
            <span className="hidden md:inline text-xs font-semibold text-slate-700 dark:text-slate-300">
              {user?.name || (admin ? "Admin" : "Student")}
            </span>
          </Link>

          <button
            onClick={() => {
              logout();
              go("/login");
            }}
            title="Sign out"
            className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <LogOut size={18} />
          </button>
        </div>
        {notifications && (
          <div className="absolute right-5 top-14 w-80 rounded-2xl border bg-white p-3 shadow-soft dark:border-white/10 dark:bg-[#111832] z-50">
            <div className="flex items-center justify-between px-2 py-1 border-b pb-2">
              <span className="font-bold text-xs uppercase text-slate-400">
                Notifications ({unreadCount} new)
              </span>
              <Link
                to={admin ? "/admin/notices" : "/student/notifications"}
                onClick={() => setNotifications(false)}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                View all
              </Link>
            </div>
            {notifData.slice(0, 4).map((x) => (
              <p
                className="border-b p-2.5 text-xs last:border-0 hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg transition"
                key={x.id}
              >
                <b className="block text-slate-800 dark:text-slate-200">{x.title}</b>
                <span className="text-[10px] text-slate-400">
                  {x.date || "Today"} · {x.category || "HostelOps"}
                </span>
              </p>
            ))}
          </div>
        )}
      </header>
      <main className="pb-20 lg:ml-64">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t bg-white/90 p-2 backdrop-blur dark:border-white/10 dark:bg-[#111832]/90 lg:hidden">
        {mobileNav.map((x) => {
          const I = x.icon;
          return (
            <Link
              aria-label={x.label}
              key={x.path}
              to={x.path}
              className={loc.pathname.startsWith(x.path) ? "text-indigo-600" : "text-slate-500"}
            >
              <I size={20} />
            </Link>
          );
        })}
      </nav>
      {palette && (
        <div className="fixed inset-0 z-50 grid place-items-start bg-slate-950/30 p-5 pt-24 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-white p-3 shadow-soft dark:bg-[#111832]">
            <div className="flex items-center gap-2">
              <Search size={18} />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-transparent p-2 outline-none"
                placeholder="Search screens..."
              />
            </div>
            {items.map((x) => (
              <button
                onClick={() => {
                  go(x.path);
                  setPalette(false);
                }}
                className="block w-full rounded-xl p-3 text-left hover:bg-slate-100 dark:hover:bg-white/10"
                key={x.path}
              >
                {x.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

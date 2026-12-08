import { useEffect, useMemo, useState } from "react";
import { Bell, Command, LogOut, Menu, Search, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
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

  const navGroups = useMemo(() => {
    const groups = [];
    for (const item of nav) {
      const section = item.section || "";
      let group = groups.find((g) => g.section === section);
      if (!group) {
        group = { section, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    }
    return groups;
  }, [nav]);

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

  const renderNavLinks = (isCompact = false, onNavigate) => (
    <div className="space-y-4">
      {navGroups.map((group) => (
        <div key={group.section || "default"} className="space-y-1">
          {group.section && !isCompact && (
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {group.section}
            </p>
          )}
          {group.items.map((x) => {
            const I = x.icon;
            const active = loc.pathname.startsWith(x.path);
            return (
              <Link
                title={x.label}
                key={x.path}
                to={x.path}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                } ${isCompact ? "justify-center px-2" : ""}`}
              >
                <I size={18} className="shrink-0" />
                {!isCompact && <span className="truncate">{x.label}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );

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
        className={`no-print fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto border-r border-slate-200 bg-white p-4 shadow-2xl transition-transform duration-300 dark:border-white/10 dark:bg-[#111832] lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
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
        <nav>{renderNavLinks(false, () => setMobileOpen(false))}</nav>
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-30 hidden overflow-y-auto border-r border-slate-200/70 bg-white/75 p-3 backdrop-blur-xl transition-all duration-200 dark:border-white/10 dark:bg-[#111832]/85 lg:flex lg:flex-col ${
          compact ? "w-20" : "w-64"
        }`}
      >
        <button
          type="button"
          onClick={() => setCompact(!compact)}
          className={`mb-6 flex items-center ${compact ? "justify-center" : "px-1"}`}
          title={compact ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Logo compact={compact} />
        </button>
        <nav className="flex-1 pb-4">{renderNavLinks(compact)}</nav>
      </aside>

      {/* Topbar */}
      <header
        className={`no-print sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/75 px-5 backdrop-blur-xl transition-[margin] duration-200 dark:border-white/10 dark:bg-[#111832]/85 ${
          compact ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-xl p-1.5 hover:bg-slate-100 lg:hidden dark:hover:bg-white/10"
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Workspace / {nav.find((x) => loc.pathname.startsWith(x.path))?.label || "Overview"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPalette(true)}
            className="hidden items-center rounded-xl border border-slate-200/80 px-3 py-2 text-sm text-slate-500 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10 sm:flex"
          >
            <Command size={16} /> <span className="ml-2">Search</span>
          </button>
          <button
            aria-label="Notifications"
            onClick={() => setNotifications(!notifications)}
            className="relative rounded-xl p-2 transition hover:bg-slate-100 dark:hover:bg-white/10"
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
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100 dark:hover:bg-white/10"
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
            <span className="hidden text-xs font-semibold text-slate-700 dark:text-slate-300 md:inline">
              {user?.name || (admin ? "Admin" : "Student")}
            </span>
          </Link>

          <button
            onClick={() => {
              logout();
              go("/login");
            }}
            title="Sign out"
            className="rounded-xl p-2 transition hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* Notifications Dropdown */}
        <AnimatePresence>
          {notifications && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="absolute right-5 top-14 z-50 w-80 origin-top-right rounded-2xl border border-slate-200/80 bg-white p-3 shadow-soft dark:border-white/10 dark:bg-[#111832]"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-2 pt-1 dark:border-white/10">
                <span className="text-xs font-bold uppercase text-slate-400">
                  Notifications ({unreadCount} new)
                </span>
                <Link
                  to={admin ? "/admin/notices" : "/student/notifications"}
                  onClick={() => setNotifications(false)}
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  View all
                </Link>
              </div>
              {notifData.length === 0 ? (
                <div className="py-6 text-center">
                  <Bell size={24} className="mx-auto text-slate-300 dark:text-slate-600" />
                  <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    No notifications yet
                  </p>
                </div>
              ) : (
                notifData.slice(0, 4).map((x) => (
                  <p
                    className="rounded-lg border-b border-slate-100 p-2.5 text-xs transition last:border-0 hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/5"
                    key={x.id}
                  >
                    <b className="block text-slate-800 dark:text-slate-200">{x.title}</b>
                    <span className="text-[10px] text-slate-400">
                      {x.date || "Today"} · {x.category || "HostelOps"}
                    </span>
                  </p>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className={`pb-20 transition-[margin] duration-200 print:ml-0 print:pb-0 ${compact ? "lg:ml-20" : "lg:ml-64"}`}>
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-slate-200/80 bg-white/90 px-2 py-1.5 backdrop-blur dark:border-white/10 dark:bg-[#111832]/90 lg:hidden">
        {mobileNav.map((x) => {
          const I = x.icon;
          const active = loc.pathname.startsWith(x.path);
          return (
            <Link
              aria-label={x.label}
              key={x.path}
              to={x.path}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 transition ${
                active
                  ? "text-indigo-600 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobileBottomNavPill"
                  className="absolute inset-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/20"
                  transition={{ duration: 0.2, ease: "easeOut" }}
                />
              )}
              <I size={19} className="relative z-10" />
              <span className="relative z-10 text-[10px] font-semibold">{x.label.split(" ")[0]}</span>
            </Link>
          );
        })}
        <button
          type="button"
          aria-label="More navigation options"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
        >
          <Menu size={19} />
          <span className="text-[10px] font-semibold">More</span>
        </button>
      </nav>

      {/* Cmd+K Command Palette */}
      <AnimatePresence>
        {palette && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setPalette(false)}
            className="fixed inset-0 z-50 grid place-items-start bg-slate-950/30 p-5 pt-24 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xl dark:border-white/10 dark:bg-[#111832]"
            >
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2 dark:border-white/10">
                <Search size={18} className="text-slate-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-transparent p-1.5 text-sm outline-none dark:text-white"
                  placeholder="Search screens..."
                />
              </div>
              <div className="mt-2 max-h-72 overflow-y-auto">
                {items.length === 0 ? (
                  <p className="p-4 text-center text-xs text-slate-400">No matching screens</p>
                ) : (
                  items.map((x) => {
                    const I = x.icon;
                    return (
                      <button
                        onClick={() => {
                          go(x.path);
                          setPalette(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm font-medium transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                        key={x.path}
                      >
                        <I size={16} className="text-indigo-500" />
                        <span>{x.label}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

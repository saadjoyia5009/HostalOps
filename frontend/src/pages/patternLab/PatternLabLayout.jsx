import { Outlet, Link } from "react-router-dom";
import { ArrowLeft, Home, Sun, Moon, Layers, Sparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export function PatternLabLayout() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 font-sans">
      {/* Pattern Lab Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/pattern-lab"
              className="flex items-center gap-2.5 font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-soft">
                <Layers size={18} />
              </div>
              <div className="flex flex-col">
                <span className="leading-tight">Pattern Lab</span>
                <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                  GoF 20 in HostelOps
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
            >
              <ArrowLeft size={14} /> Back to App
            </Link>

            <Link
              to="/pattern-lab"
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
            >
              <Home size={15} /> <span className="hidden sm:inline">Catalog</span>
            </Link>

            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Outlet */}
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default PatternLabLayout;

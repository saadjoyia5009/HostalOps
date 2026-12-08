import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Sparkles,
  Layers,
  ArrowRight,
  Monitor,
  ExternalLink,
  Box,
  Cpu,
  Workflow,
  X,
  ClipboardList,
} from "lucide-react";
import { PATTERNS } from "./patternsData";

const CATEGORY_TABS = ["All", "Creational", "Structural", "Behavioral"];

export function PatternLabHome() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Presentation mode toggle
  const [presentationMode, setPresentationMode] = useState(() => {
    return localStorage.getItem("pattern-presentation-mode") === "true";
  });

  useEffect(() => {
    localStorage.setItem("pattern-presentation-mode", presentationMode ? "true" : "false");
  }, [presentationMode]);

  const [showCheatSheet, setShowCheatSheet] = useState(false);

  // Category counts
  const categoryCounts = useMemo(() => {
    return {
      All: PATTERNS.length,
      Creational: PATTERNS.filter((p) => p.category === "Creational").length,
      Structural: PATTERNS.filter((p) => p.category === "Structural").length,
      Behavioral: PATTERNS.filter((p) => p.category === "Behavioral").length,
    };
  }, []);

  const filteredPatterns = useMemo(() => {
    return PATTERNS.filter((p) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = p.name.toLowerCase().includes(q);
        const matchIntent = p.intent.toLowerCase().includes(q);
        const matchUsed = p.usedIn.some((u) => u.label.toLowerCase().includes(q));
        if (!matchName && !matchIntent && !matchUsed) return false;
      }
      if (activeCategory !== "All" && p.category !== activeCategory) {
        return false;
      }
      return true;
    });
  }, [search, activeCategory]);

  return (
    <div
      className={`mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 ${
        presentationMode ? "text-lg" : ""
      }`}
    >
      {/* Animated Hero */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 p-8 text-white shadow-2xl dark:border dark:border-white/10">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-300 backdrop-blur border border-indigo-400/30">
                <Sparkles size={13} /> Gang of Four Architectural Showcase
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                HostelOps Production Suite
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-indigo-300">
              Design Patterns Laboratory
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Explore {PATTERNS.length} production design patterns applied across real HostelOps admin and student
              workflows. Complete with interactive demos, class source code, UML diagrams, and viva
              comparison guides.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                ⚡ {PATTERNS.length} Gang of Four Patterns
              </span>
              <span className="rounded-xl bg-violet-500/20 text-violet-300 px-3 py-1.5 text-xs font-semibold border border-violet-500/30">
                5 Creational
              </span>
              <span className="rounded-xl bg-sky-500/20 text-sky-300 px-3 py-1.5 text-xs font-semibold border border-sky-500/30">
                6 Structural
              </span>
              <span className="rounded-xl bg-emerald-500/20 text-emerald-300 px-3 py-1.5 text-xs font-semibold border border-emerald-500/30">
                9 Behavioral
              </span>
            </div>
          </div>

          {/* Presentation Mode Toggle + Viva Cheat Sheet */}
          <div className="flex flex-col items-start lg:items-end gap-2">
            <div className="flex flex-wrap gap-2">
             
              
            </div>
            <span className="text-[11px] text-slate-400">
              {presentationMode ? "Enlarged fonts & clean presentation" : "Standard developer view"}
            </span>
          </div>
        </div>
      </header>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Patterns
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {categoryCounts.All}
          </p>
          <p className="text-[11px] text-slate-500">Fully documented in HostelOps</p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 bg-violet-50/40 p-4 shadow-soft dark:border-violet-900/30 dark:bg-violet-950/20">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            Creational
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-violet-700 dark:text-violet-300">
            {categoryCounts.Creational} Patterns
          </p>
          <p className="text-[11px] text-violet-600/80 dark:text-violet-400/80">
            Factory, Builder, Prototype...
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200/80 bg-sky-50/40 p-4 shadow-soft dark:border-sky-900/30 dark:bg-sky-950/20">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Structural
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-sky-700 dark:text-sky-300">
            {categoryCounts.Structural} Patterns
          </p>
          <p className="text-[11px] text-sky-600/80 dark:text-sky-400/80">
            Composite, Facade, Decorator...
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-soft dark:border-emerald-900/30 dark:bg-emerald-950/20">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Behavioral
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-700 dark:text-emerald-300">
            {categoryCounts.Behavioral} Patterns
          </p>
          <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
            Observer, State, Strategy...
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category Tabs with sliding indicator */}
        <div className="relative flex rounded-2xl bg-slate-200/70 p-1.5 dark:bg-white/5">
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveCategory(tab)}
                className={`relative flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "text-indigo-600 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="patternCategoryTab"
                    className="absolute inset-0 rounded-xl bg-white shadow-soft dark:bg-white/10"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  />
                )}
                <span className="relative z-10">{tab}</span>
                <span
                  className={`relative z-10 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                      : "bg-slate-300/60 text-slate-700 dark:bg-white/10 dark:text-slate-400"
                  }`}
                >
                  {categoryCounts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pattern, screen, intent..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Responsive Patterns Grid */}
      <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filteredPatterns.map((p, idx) => {
            const isCreational = p.category === "Creational";
            const isStructural = p.category === "Structural";

            const badgeBg = isCreational
              ? "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300 border-violet-200 dark:border-violet-500/30"
              : isStructural
                ? "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300 border-sky-200 dark:border-sky-500/30"
                : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30";

            return (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: idx * 0.02 }}
              >
                <Link
                  to={`/pattern-lab/${p.id}`}
                  className="group block h-full rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-indigo-400 dark:border-white/10 dark:bg-slate-900 dark:hover:border-indigo-500/40"
                >
                  <div className="flex h-full flex-col justify-between space-y-4">
                    <div>
                      {/* Top Category Badge */}
                      <div className="flex items-center justify-between">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeBg}`}
                        >
                          {p.category}
                        </span>

                        <span className="text-xs font-mono text-slate-400 group-hover:text-indigo-600 transition dark:group-hover:text-indigo-400">
                          #{idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                        </span>
                      </div>

                      {/* Pattern Title */}
                      <h2 className="mt-3 font-display text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition dark:text-white dark:group-hover:text-indigo-400">
                        {p.name}
                      </h2>

                      {/* Intent */}
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed dark:text-slate-300 line-clamp-3">
                        {p.intent}
                      </p>

                      {/* Used in chips */}
                      <div className="mt-4 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          HostelOps Screen Bindings:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {p.usedIn.map((u, i) => (
                            <span
                              key={i}
                              className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-300"
                            >
                              {u.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Link Callout */}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-indigo-600 transition group-hover:translate-x-1 dark:border-white/5 dark:text-indigo-400">
                      <span>Explore Pattern Dossier</span>
                      <ArrowRight size={14} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {filteredPatterns.length === 0 && (
        <div className="rounded-3xl border border-dashed border-slate-200 p-12 text-center dark:border-white/10">
          <Layers className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 font-bold text-slate-700 dark:text-slate-200">No patterns matched</h3>
          <p className="mt-1 text-xs text-slate-400">
            No design pattern found matching "{search}".
          </p>
        </div>
      )}

      {/* Viva Cheat Sheet Modal */}
      <AnimatePresence>
        {showCheatSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto p-4 pt-10"
            onClick={() => setShowCheatSheet(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl mb-10"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-3xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-4">
                <div className="flex items-center gap-3">
                  <ClipboardList size={20} className="text-white" />
                  <h2 className="text-lg font-extrabold text-white">Viva Cheat Sheet</h2>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold text-white">
                    {PATTERNS.length} Patterns
                  </span>
                </div>
                <button
                  onClick={() => setShowCheatSheet(false)}
                  className="rounded-xl bg-white/20 p-1.5 text-white hover:bg-white/30 transition"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-8 text-sm">
                {/* Section 1: Category Overview */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">
                    Patterns by Category
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {["Creational", "Structural", "Behavioral"].map((cat) => {
                      const catColors = {
                        Creational:
                          "border-violet-200 bg-violet-50/50 dark:border-violet-800 dark:bg-violet-950/30",
                        Structural:
                          "border-sky-200 bg-sky-50/50 dark:border-sky-800 dark:bg-sky-950/30",
                        Behavioral:
                          "border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30",
                      };
                      const catBadge = {
                        Creational:
                          "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
                        Structural: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
                        Behavioral:
                          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
                      };
                      const pats = PATTERNS.filter((p) => p.category === cat);
                      return (
                        <div key={cat} className={`rounded-xl border p-3 ${catColors[cat]}`}>
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold mb-2 ${catBadge[cat]}`}
                          >
                            {cat} ({pats.length})
                          </span>
                          <ul className="space-y-0.5">
                            {pats.map((p) => (
                              <li key={p.id} className="text-xs text-slate-700 dark:text-slate-300">
                                • {p.name}
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 2: Viva Comparisons */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">
                    Key Viva Comparisons
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { a: "State", b: "Strategy" },
                      { a: "Abstract Factory", b: "Factory Method" },
                      { a: "Decorator", b: "Proxy" },
                      { a: "Composite", b: "Facade" },
                    ].map(({ a, b }) => {
                      const patternA = PATTERNS.find((p) => p.name === a);
                      const patternB = PATTERNS.find((p) => p.name === b);
                      const diff =
                        patternA?.similarTo?.pattern === b
                          ? patternA.similarTo.difference
                          : patternB?.similarTo?.pattern === a
                            ? patternB.similarTo.difference
                            : "See individual pattern details.";
                      return (
                        <div
                          key={`${a}-${b}`}
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="rounded-lg bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                              {a}
                            </span>
                            <span className="text-xs text-slate-400 font-bold">vs</span>
                            <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                              {b}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {diff}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 3: Full Pattern → Class → Screen Table */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">
                    Pattern → Key Class → HostelOps Screen
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800 text-left">
                          <th className="px-3 py-2 font-bold text-slate-500 dark:text-slate-400">
                            #
                          </th>
                          <th className="px-3 py-2 font-bold text-slate-500 dark:text-slate-400">
                            Pattern
                          </th>
                          <th className="px-3 py-2 font-bold text-slate-500 dark:text-slate-400">
                            Category
                          </th>
                          <th className="px-3 py-2 font-bold text-slate-500 dark:text-slate-400">
                            Key Class
                          </th>
                          <th className="px-3 py-2 font-bold text-slate-500 dark:text-slate-400">
                            HostelOps Screen
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {PATTERNS.map((p, i) => (
                          <tr
                            key={p.id}
                            className={`border-t border-slate-100 dark:border-slate-800 ${i % 2 === 0 ? "bg-white dark:bg-slate-900" : "bg-slate-50/50 dark:bg-slate-800/30"}`}
                          >
                            <td className="px-3 py-2 text-slate-400 font-mono">{i + 1}</td>
                            <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-200">
                              <Link
                                to={`/pattern-lab/${p.id}`}
                                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                                onClick={() => setShowCheatSheet(false)}
                              >
                                {p.name}
                              </Link>
                            </td>
                            <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                              {p.category}
                            </td>
                            <td className="px-3 py-2 font-mono text-indigo-600 dark:text-indigo-400">
                              {p.classes[0] || "—"}
                            </td>
                            <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                              {p.usedIn[0]?.label || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default PatternLabHome;

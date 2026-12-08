import { useState, useEffect, useMemo, lazy, Suspense, Component } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Code,
  Layers,
  Sparkles,
  Copy,
  Check,
  FileCode,
  ExternalLink,
  HelpCircle,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  CheckCircle2,
  XCircle,
  PlayCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { PATTERNS } from "./patternsData";
import { SNIPPETS } from "./snippets";
import { Button, Card } from "../../components/ui";

const TABS = ["Live Demo", "Code", "Diagram & Notes"];

// Built-in Lightweight Syntax Highlighter
function HighlightedCode({ code }) {
  const lines = useMemo(() => code.trim().split("\n"), [code]);

  return (
    <div className="overflow-x-auto font-mono text-xs leading-relaxed">
      <table className="w-full border-collapse">
        <tbody>
          {lines.map((line, idx) => {
            // Simple syntax tokenization via regex
            let formatted = line.replace(/</g, "&lt;").replace(/>/g, "&gt;");

            // Comments
            if (line.trim().startsWith("//")) {
              return (
                <tr key={idx} className="hover:bg-slate-800/50">
                  <td className="w-10 select-none pr-4 text-right text-slate-600 font-mono text-[11px]">
                    {idx + 1}
                  </td>
                  <td className="text-slate-400 italic">
                    <span dangerouslySetInnerHTML={{ __html: formatted }} />
                  </td>
                </tr>
              );
            }

            // Keyword replacements
            formatted = formatted.replace(
              /\b(class|export|import|from|default|return|const|let|var|new|extends|super|this|throw|static|async|await|constructor|if|else)\b/g,
              '<span class="text-indigo-400 font-semibold">$1</span>',
            );
            // Function/Method names
            formatted = formatted.replace(
              /\b([a-zA-Z0-9_$]+)(?=\()/g,
              '<span class="text-cyan-300">$1</span>',
            );
            // Strings
            formatted = formatted.replace(
              /(["'`].*?["'`])/g,
              '<span class="text-emerald-300">$1</span>',
            );

            return (
              <tr key={idx} className="hover:bg-slate-800/50">
                <td className="w-10 select-none pr-4 text-right text-slate-600 font-mono text-[11px]">
                  {idx + 1}
                </td>
                <td className="text-slate-200">
                  <span dangerouslySetInnerHTML={{ __html: formatted }} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Interactive SVG UML Diagram Component
function PatternUmlDiagram({ pattern }) {
  const isCreational = pattern.category === "Creational";
  const isStructural = pattern.category === "Structural";

  const colorPrimary = isCreational ? "#8b5cf6" : isStructural ? "#0284c7" : "#10b981";
  const colorBg = isCreational ? "#f5f3ff" : isStructural ? "#f0f9ff" : "#ecfdf5";

  return (
    <div className="relative w-full overflow-x-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-slate-900">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/10">
        <div>
          <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            UML Structural Architecture Diagram
          </h4>
          <p className="text-xs text-slate-400">Class relationship mapping for {pattern.name}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-white/10 dark:text-slate-300">
          SVG Vector UML
        </span>
      </div>

      <div className="mt-4 flex min-w-[550px] justify-center py-6">
        <svg width="600" height="260" viewBox="0 0 600 260" className="overflow-visible">
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={colorPrimary} />
            </marker>
          </defs>

          {/* Client Box */}
          <g transform="translate(30, 90)">
            <rect
              width="150"
              height="80"
              rx="12"
              fill={colorBg}
              stroke={colorPrimary}
              strokeWidth="2"
              className="drop-shadow-sm"
            />
            <text x="75" y="30" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="bold">
              {pattern.diagram?.client || "HostelOps Client"}
            </text>
            <line
              x1="10"
              y1="42"
              x2="140"
              y2="42"
              stroke={colorPrimary}
              strokeWidth="1"
              opacity="0.4"
            />
            <text x="75" y="60" textAnchor="middle" fill="#64748b" fontSize="10">
              + execute()
            </text>
          </g>

          {/* Arrow Client -> Primary Interface */}
          <line
            x1="180"
            y1="130"
            x2="250"
            y2="130"
            stroke={colorPrimary}
            strokeWidth="2"
            strokeDasharray="4 4"
            markerEnd="url(#arrow)"
          />

          {/* Primary Abstraction Box */}
          <g transform="translate(250, 40)">
            <rect
              width="160"
              height="90"
              rx="12"
              fill="#1e1b4b"
              stroke="#6366f1"
              strokeWidth="2"
              className="drop-shadow-md"
            />
            <text x="80" y="25" textAnchor="middle" fill="#c7d2fe" fontSize="9" fontStyle="italic">
              &lt;&lt;interface&gt;&gt;
            </text>
            <text x="80" y="42" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
              {pattern.classes[0] || pattern.name}
            </text>
            <line x1="10" y1="52" x2="150" y2="52" stroke="#6366f1" strokeWidth="1" opacity="0.4" />
            <text x="80" y="70" textAnchor="middle" fill="#94a3b8" fontSize="10">
              + operation(): Result
            </text>
          </g>

          {/* Concrete Implementation Box 1 */}
          <g transform="translate(440, 30)">
            <rect
              width="140"
              height="70"
              rx="10"
              fill={colorBg}
              stroke={colorPrimary}
              strokeWidth="1.5"
            />
            <text x="70" y="28" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="bold">
              {pattern.classes[1] || "ConcreteHandlerA"}
            </text>
            <line
              x1="10"
              y1="38"
              x2="130"
              y2="38"
              stroke={colorPrimary}
              strokeWidth="1"
              opacity="0.3"
            />
            <text x="70" y="55" textAnchor="middle" fill="#64748b" fontSize="9">
              + handle(): void
            </text>
          </g>

          {/* Concrete Implementation Box 2 */}
          <g transform="translate(440, 130)">
            <rect
              width="140"
              height="70"
              rx="10"
              fill={colorBg}
              stroke={colorPrimary}
              strokeWidth="1.5"
            />
            <text x="70" y="28" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="bold">
              {pattern.classes[2] || "ConcreteHandlerB"}
            </text>
            <line
              x1="10"
              y1="38"
              x2="130"
              y2="38"
              stroke={colorPrimary}
              strokeWidth="1"
              opacity="0.3"
            />
            <text x="70" y="55" textAnchor="middle" fill="#64748b" fontSize="9">
              + handle(): void
            </text>
          </g>

          {/* Arrows Abstraction -> Concretes */}
          <path
            d="M 410 85 L 440 65"
            stroke={colorPrimary}
            strokeWidth="1.5"
            markerEnd="url(#arrow)"
          />
          <path
            d="M 410 85 L 440 165"
            stroke={colorPrimary}
            strokeWidth="1.5"
            markerEnd="url(#arrow)"
          />
        </svg>
      </div>
    </div>
  );
}

const DEMO_COMPONENTS = {
  "abstract-factory": lazy(() => import("./demos/AbstractFactoryDemo")),
  "factory-method": lazy(() => import("./demos/FactoryMethodDemo")),
  builder: lazy(() => import("./demos/BuilderDemo")),
  prototype: lazy(() => import("./demos/PrototypeDemo")),
  singleton: lazy(() => import("./demos/SingletonDemo")),
  composite: lazy(() => import("./demos/CompositeDemo")),
  facade: lazy(() => import("./demos/FacadeDemo")),
  decorator: lazy(() => import("./demos/DecoratorDemo")),
  proxy: lazy(() => import("./demos/ProxyDemo")),
  adapter: lazy(() => import("./demos/AdapterDemo")),
  bridge: lazy(() => import("./demos/BridgeDemo")),
  state: lazy(() => import("./demos/StateDemo")),
  strategy: lazy(() => import("./demos/StrategyDemo")),
  "chain-of-responsibility": lazy(() => import("./demos/ChainDemo")),
  observer: lazy(() => import("./demos/ObserverDemo")),
  command: lazy(() => import("./demos/CommandDemo")),
  memento: lazy(() => import("./demos/MementoDemo")),
  "template-method": lazy(() => import("./demos/TemplateMethodDemo")),
  iterator: lazy(() => import("./demos/IteratorDemo")),
  visitor: lazy(() => import("./demos/VisitorDemo")),
};

class DemoErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-8 text-center space-y-2">
          <p className="text-2xl">⚠️</p>
          <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">Demo crashed</p>
          <p className="text-xs text-rose-500 dark:text-rose-400 font-mono">
            {this.state.error?.message}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

// Demo Host Component
function DemoHost({ pattern }) {
  const DemoComponent = DEMO_COMPONENTS[pattern.id];

  if (DemoComponent) {
    return (
      <DemoErrorBoundary>
        <Suspense
          fallback={
            <Card className="p-12 text-center text-xs text-slate-400">
              Loading interactive pattern sandbox...
            </Card>
          }
        >
          <DemoComponent />
        </Suspense>
      </DemoErrorBoundary>
    );
  }

  return (
    <Card className="p-8 text-center space-y-4">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600 shadow-soft dark:bg-indigo-950/40 dark:text-indigo-400">
        <PlayCircle size={28} />
      </div>

      <div className="max-w-md mx-auto space-y-2">
        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Interactive Live Demo Sandbox
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          The real-time interactive demo component for <b>{pattern.name}</b> is staged for Pattern
          Lab Behavioral Step. You can preview the production class implementation in the{" "}
          <b>Code</b> tab or examine structural UML links in <b>Diagram & Notes</b>.
        </p>
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
        {pattern.usedIn.map((screen, idx) => (
          <Link
            key={idx}
            to={screen.path}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-indigo-400"
          >
            <span>Open in App: {screen.label}</span>
            <ExternalLink size={12} />
          </Link>
        ))}
      </div>
    </Card>
  );
}

export function PatternDetail() {
  const { patternName } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Code");
  const [copied, setCopied] = useState(false);
  const [presentationMode] = useState(
    () => localStorage.getItem("pattern-presentation-mode") === "true",
  );

  // Match pattern by slug id or name
  const currentIndex = useMemo(() => {
    return PATTERNS.findIndex(
      (p) => p.id === patternName || p.name.toLowerCase().replace(/\s+/g, "-") === patternName,
    );
  }, [patternName]);

  const pattern = PATTERNS[currentIndex] || PATTERNS[0];
  const snippet = SNIPPETS[pattern.id] || "// Source snippet compiling...";

  // Prev / Next navigation
  const prevPattern = PATTERNS[(currentIndex - 1 + PATTERNS.length) % PATTERNS.length];
  const nextPattern = PATTERNS[(currentIndex + 1) % PATTERNS.length];

  // Keyboard navigation listener (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowLeft") {
        navigate(`/pattern-lab/${prevPattern.id}`);
      } else if (e.key === "ArrowRight") {
        navigate(`/pattern-lab/${nextPattern.id}`);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevPattern.id, nextPattern.id, navigate]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    toast.success("Pattern class source copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const isCreational = pattern.category === "Creational";
  const isStructural = pattern.category === "Structural";

  const badgeBg = isCreational
    ? "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300 border-violet-200 dark:border-violet-500/30"
    : isStructural
      ? "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300 border-sky-200 dark:border-sky-500/30"
      : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30";

  return (
    <div
      className={`mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 ${presentationMode ? "text-lg" : ""}`}
    >
      {/* Top Breadcrumb & Next/Prev Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/pattern-lab"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft size={14} /> Back to Catalog
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to={`/pattern-lab/${prevPattern.id}`}
            title={`Previous: ${prevPattern.name} (←)`}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
          >
            <ChevronLeft size={14} />
            <span className="hidden sm:inline">{prevPattern.name}</span>
          </Link>

          <Link
            to={`/pattern-lab/${nextPattern.id}`}
            title={`Next: ${nextPattern.name} (→)`}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
          >
            <span className="hidden sm:inline">{nextPattern.name}</span>
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      {/* Pattern Header Card */}
      <header className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-7 text-white shadow-soft dark:border dark:border-white/10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeBg}`}>
                {pattern.category} Pattern
              </span>
              <span className="text-xs text-indigo-300 font-mono">
                #{currentIndex + 1 < 10 ? `0${currentIndex + 1}` : currentIndex + 1} of {PATTERNS.length}
              </span>
            </div>

            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {pattern.name}
            </h1>

            <p className="mt-2 max-w-3xl text-sm text-slate-300 leading-relaxed font-medium">
              "{pattern.intent}"
            </p>
          </div>
        </div>
      </header>

      {/* 3 Tabs Header with sliding indicator */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 dark:border-white/10">
        <div className="relative flex rounded-2xl bg-slate-200/70 p-1.5 dark:bg-white/5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative rounded-xl px-5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "text-indigo-600 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activePatternDetailTab"
                    className="absolute inset-0 rounded-xl bg-white shadow-soft dark:bg-white/10"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-400 hidden sm:inline">
          Use ← / → keys to cycle patterns
        </span>
      </div>

      {/* Tab 1: Live Demo */}
      {activeTab === "Live Demo" && (
        <motion.div
          key="demo-tab"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="space-y-6"
        >
          <DemoHost pattern={pattern} />
        </motion.div>
      )}

      {/* Tab 2: Code Snippets */}
      {activeTab === "Code" && (
        <motion.div
          key="code-tab"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode size={16} className="text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                HostelOps Production Implementation ({pattern.classes.join(", ")})
              </span>
            </div>

            <Button
              onClick={handleCopyCode}
              variant="secondary"
              size="sm"
              className="text-xs flex items-center gap-1.5"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              {copied ? "Copied!" : "Copy Code"}
            </Button>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-5 shadow-2xl">
            <HighlightedCode code={snippet} />
          </div>
        </motion.div>
      )}

      {/* Tab 3: Diagram & Notes */}
      {activeTab === "Diagram & Notes" && (
        <motion.div
          key="diagram-tab"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="space-y-6"
        >
          {/* SVG UML Diagram */}
          <PatternUmlDiagram pattern={pattern} />

          {/* Problem & Solution Dossier */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card className="p-6 space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                The HostelOps Architectural Problem
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap dark:text-slate-300">
                {pattern.problem}
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                The Pattern Solution
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap dark:text-slate-300">
                {pattern.solution}
              </p>
            </Card>
          </div>

          {/* Pros & Cons */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card className="p-6 space-y-3">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" /> Architectural Advantages
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {pattern.pros.map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <XCircle size={16} className="text-amber-500" /> Trade-offs & Limitations
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {pattern.cons.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Viva Comparison & SOLID Chips */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card className="p-6 space-y-3 border-indigo-200 bg-indigo-50/40 dark:border-indigo-900/30 dark:bg-indigo-950/20">
              <div className="flex items-center gap-2">
                <GitCompare size={16} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Viva Defense: Compare with {pattern.similarTo?.pattern}
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-300">
                {pattern.similarTo?.difference}
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Supported SOLID Principles
                </h3>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {pattern.solid.map((s, i) => (
                  <span
                    key={i}
                    className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                  >
                    ✓ {s}
                  </span>
                ))}
              </div>
            </Card>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default PatternDetail;

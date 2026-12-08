import { Loader2, Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";

const variants = {
  primary: "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-glow",
  secondary:
    "border border-slate-200 bg-white text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-white",
  ghost: "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10",
};
export function Button({ children, variant = "primary", loading, className = "", ...props }) {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </motion.button>
  );
}
export function Input({ label, icon: Icon, error, className = "", ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </span>
      <span className="relative block">
        {Icon && <Icon size={17} className="absolute left-3 top-3 text-slate-400" />}
        <input
          className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white ${Icon ? "pl-10" : ""} ${error ? "border-rose-400 animate-shake" : "border-slate-200"} ${className}`}
          {...props}
        />
      </span>
      {error && (
        <motion.span
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 block text-xs text-rose-500"
        >
          {error}
        </motion.span>
      )}
    </label>
  );
}
export function Checkbox({ label, ...props }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        {...props}
      />
      {label}
    </label>
  );
}
export function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-soft dark:border-white/10 dark:bg-[#111832] ${className}`}
    >
      {children}
    </div>
  );
}
export function Badge({ children, className = "" }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
      {children}
    </span>
  );
}
export function Container({ children, className = "" }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>;
}
export function SectionHeading({ eyebrow, title, text }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-bold uppercase tracking-[.18em] text-indigo-600">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-slate-600 dark:text-slate-300">{text}</p>}
    </div>
  );
}
export function Logo({ light = false, compact = false }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-display text-lg font-extrabold ${light ? "text-white" : "text-slate-900 dark:text-white"}`}
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm text-white shadow-glow">
        H
      </span>
      {!compact && "HostelOps"}
    </span>
  );
}
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle colour theme"
      className="grid h-10 w-10 place-items-center rounded-xl text-slate-600 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
export function AnimatedCounter({ value, suffix = "" }) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="font-display text-3xl font-bold"
    >
      {value}
      {suffix}
    </motion.span>
  );
}
export function Accordion({ items }) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <details
          key={item.question}
          className="group rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5"
        >
          <summary className="cursor-pointer list-none font-semibold">
            {item.question}
            <span className="float-right text-indigo-500 group-open:rotate-45">+</span>
          </summary>
          <p className="pt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
export function Tabs({ tabs, active, onChange }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          role="tab"
          aria-selected={active === tab}
          key={tab}
          onClick={() => onChange(tab)}
          className={`rounded-xl px-3 py-2 text-sm font-semibold ${active === tab ? "bg-indigo-600 text-white" : "text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"}`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
export function Stepper({ step }) {
  return (
    <div className="mb-7 flex items-center gap-2">
      {["Account", "Details", "Review"].map((label, index) => (
        <div className="flex flex-1 items-center gap-2" key={label}>
          <span
            className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${step >= index + 1 ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400 dark:bg-white/10"}`}
          >
            {index + 1}
          </span>
          {index < 2 && (
            <span
              className={`h-px flex-1 ${step > index + 1 ? "bg-indigo-600" : "bg-slate-200 dark:bg-white/10"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

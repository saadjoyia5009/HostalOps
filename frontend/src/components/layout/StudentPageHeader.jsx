import { motion } from "framer-motion";

export function StudentPageHeader({
  eyebrow = "Student Workspace",
  title,
  subtitle = "Everything you need, beautifully organised.",
  actions,
  className = "",
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`no-print mb-6 rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 p-6 text-white shadow-soft sm:p-7 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-sm text-indigo-100/90">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </motion.header>
  );
}

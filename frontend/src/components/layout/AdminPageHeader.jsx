import { motion } from "framer-motion";

export function AdminPageHeader({
  eyebrow = "Hostel Administration",
  title,
  description,
  actions,
  media,
  className = "",
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-6 text-white shadow-soft sm:p-7 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {media}
          <div>
            {eyebrow && (
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                {eyebrow}
              </span>
            )}
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </h1>
            {description && (
              <p className="mt-1.5 max-w-2xl text-sm text-indigo-100/90">{description}</p>
            )}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </motion.header>
  );
}

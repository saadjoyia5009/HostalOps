import { Link } from "react-router-dom";
const colors = {
  Creational: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  Structural: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Behavioral: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
};
export function PatternBadge({ name, category }) {
  return (
    <Link
      to={`/pattern-lab/${name.toLowerCase().replace(/\s+/g, "-")}`}
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${colors[category]}`}
    >
      Pattern: {name} ({category})
    </Link>
  );
}

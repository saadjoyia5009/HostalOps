import { motion } from "framer-motion";
import { BedDouble, CheckCircle2, Clock, UserCheck, Wrench } from "lucide-react";
import { Card } from "../../../components/ui";

const summaryCards = [
  {
    key: "total",
    label: "Total Rooms",
    icon: BedDouble,
    color: "from-indigo-500 to-indigo-600",
    textColor: "text-indigo-600 dark:text-indigo-400",
    bgColor: "bg-indigo-50 dark:bg-indigo-950/30",
  },
  {
    key: "vacant",
    label: "Vacant",
    icon: CheckCircle2,
    color: "from-emerald-500 to-teal-600",
    textColor: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
  },
  {
    key: "booked",
    label: "Booked",
    icon: Clock,
    color: "from-amber-500 to-orange-600",
    textColor: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-50 dark:bg-amber-950/30",
  },
  {
    key: "occupied",
    label: "Occupied",
    icon: UserCheck,
    color: "from-rose-500 to-red-600",
    textColor: "text-rose-600 dark:text-rose-400",
    bgColor: "bg-rose-50 dark:bg-rose-950/30",
  },
  {
    key: "maintenance",
    label: "Under Maintenance",
    icon: Wrench,
    color: "from-purple-500 to-violet-600",
    textColor: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-50 dark:bg-purple-950/30",
  },
];

export function RoomSummary({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {summaryCards.map((card, idx) => {
        const Icon = card.icon;
        const count = stats[card.key] ?? 0;
        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05, duration: 0.22 }}
            whileHover={{ y: -3 }}
          >
            <Card className="relative overflow-hidden p-4 transition-all hover:shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    {count}
                  </p>
                </div>
                <div
                  className={`grid h-10 w-10 place-items-center rounded-xl ${card.bgColor} ${card.textColor}`}
                >
                  <Icon size={20} />
                </div>
              </div>
              <div
                className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.color}`}
              />
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

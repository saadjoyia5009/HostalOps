import { motion } from "framer-motion";
import { Bed, Users } from "lucide-react";
import { getRoomImage } from "../../../lib/roomImages";

const statusConfig = {
  Vacant: {
    label: "Vacant",
    dot: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    border:
      "border-emerald-200 hover:border-emerald-500 dark:border-emerald-500/30 dark:hover:border-emerald-400",
    cardBg: "hover:bg-emerald-50/30 dark:hover:bg-emerald-950/10",
    accent: "bg-emerald-500",
  },
  Booked: {
    label: "Booked",
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    border:
      "border-amber-200 hover:border-amber-500 dark:border-amber-500/30 dark:hover:border-amber-400",
    cardBg: "hover:bg-amber-50/30 dark:hover:bg-amber-950/10",
    accent: "bg-amber-500",
  },
  Occupied: {
    label: "Occupied",
    dot: "bg-rose-500",
    badge: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300",
    border:
      "border-rose-200 hover:border-rose-500 dark:border-rose-500/30 dark:hover:border-rose-400",
    cardBg: "hover:bg-rose-50/30 dark:hover:bg-rose-950/10",
    accent: "bg-rose-500",
  },
  Maintenance: {
    label: "Maintenance",
    dot: "bg-purple-500",
    badge: "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300",
    border:
      "border-purple-200 hover:border-purple-500 dark:border-purple-500/30 dark:hover:border-purple-400",
    cardBg: "hover:bg-purple-50/30 dark:hover:bg-purple-950/10",
    accent: "bg-purple-500",
  },
};

export function RoomCard({ room, isSelected, onClick }) {
  const normalizedStatus =
    room.status === "Under Maintenance" ? "Maintenance" : room.status || "Vacant";
  const config = statusConfig[normalizedStatus] || statusConfig.Vacant;
  const roomImage = getRoomImage(room.type);

  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -4, scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(room)}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-3.5 text-left shadow-soft transition-all dark:bg-[#111832] ${
        config.border
      } ${config.cardBg} ${
        isSelected ? "ring-2 ring-indigo-500 shadow-glow dark:ring-indigo-400" : ""
      }`}
    >
      {/* Top status bar accent */}
      <div className={`absolute left-0 top-0 z-10 h-1 w-full ${config.accent}`} />

      {/* Room Type Image */}
      <div className="relative mb-3 aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-900">
        <img
          src={roomImage}
          alt={`${room.type} Room ${room.no}`}
          loading="lazy"
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
        <span
          className={`absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-md ${config.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${config.dot}`} />
          {config.label}
        </span>
        <span className="absolute bottom-2 left-2.5 rounded-md bg-slate-900/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
          {room.type} · {room.beds} {room.beds === 1 ? "Bed" : "Beds"}
        </span>
      </div>

      {/* Header: Room Number & Floor */}
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
          {room.no}
        </h3>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {room.floor}
        </span>
      </div>

      {/* Room Details & Meta */}
      <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-white/5">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1 font-medium">
            <Users size={13} className="text-slate-400" />
            {room.type}
          </span>
          <span className="flex items-center gap-1">
            <Bed size={13} className="text-slate-400" />
            {room.occupied || 0}/{room.beds} occupied
          </span>
        </div>
        <p className="mt-1.5 text-right font-display text-sm font-bold text-slate-900 dark:text-white">
          Rs. {Number(room.rent || 0).toLocaleString()}
          <span className="text-[10px] font-normal text-slate-400">/mo</span>
        </p>
      </div>
    </motion.button>
  );
}

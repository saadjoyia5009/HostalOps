import { useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Bed,
  Users,
  Building,
  DollarSign,
  Edit,
  Trash2,
  Clock,
  UserCheck,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "../../../components/ui";
import { RoomContext } from "../../../services/roomState";
import { getRoomImage } from "../../../lib/roomImages";

const statusBadges = {
  Vacant: {
    label: "Vacant",
    color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    dot: "bg-emerald-500",
    description: "Room is clean, vacant, and ready for booking or maintenance.",
  },
  Booked: {
    label: "Booked",
    color: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    dot: "bg-amber-500",
    description: "Reserved for student allotment. Awaiting check-in or cancellation.",
  },
  Occupied: {
    label: "Occupied",
    color: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300",
    dot: "bg-rose-500",
    description: "Active resident living here. Cannot be booked or deleted.",
  },
  Maintenance: {
    label: "Under Maintenance",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300",
    dot: "bg-purple-500",
    description: "Repairs or inspection in progress. Closed to occupants.",
  },
};

const transitionActions = [
  {
    action: "book",
    label: "Book Room",
    targetState: "Booked",
    icon: Clock,
    color: "bg-amber-600 hover:bg-amber-700 text-white",
  },
  {
    action: "occupy",
    label: "Occupy (Check-in)",
    targetState: "Occupied",
    icon: UserCheck,
    color: "bg-rose-600 hover:bg-rose-700 text-white",
  },
  {
    action: "startMaintenance",
    label: "Start Maintenance",
    targetState: "Maintenance",
    icon: Wrench,
    color: "bg-purple-600 hover:bg-purple-700 text-white",
  },
  {
    action: "vacate",
    label: "Vacate / Clear",
    targetState: "Vacant",
    icon: CheckCircle2,
    color: "bg-emerald-600 hover:bg-emerald-700 text-white",
  },
];

export function RoomDetailsDrawer({ room, onClose, onEdit, onDelete, onTransitionState }) {
  const [isTransitioning, setIsTransitioning] = useState(false);

  if (!room) return null;

  const normalizedStatus =
    room.status === "Under Maintenance" ? "Maintenance" : room.status || "Vacant";
  const badge = statusBadges[normalizedStatus] || statusBadges.Vacant;

  // Use the State Pattern Context to query allowed transitions
  const context = new RoomContext(room);
  const allowedTransitions = context.getAllowedTransitions();

  const handleAction = async (actionItem) => {
    setIsTransitioning(true);
    try {
      const result = onTransitionState(room.id, actionItem.action);
      if (result.success) {
        toast.success(result.message || `Room status changed to ${result.newStatus}!`);
      } else {
        // Red error toast for illegal transition
        toast.error(result.error, {
          icon: "🚫",
          style: {
            border: "1px solid #f43f5e",
            padding: "14px",
            color: "#9f1239",
            background: "#fff1f2",
            fontWeight: "500",
          },
        });
      }
    } catch (err) {
      toast.error(err.message || "Transition failed.");
    } finally {
      setIsTransitioning(false);
    }
  };

  const isDeletable = normalizedStatus === "Vacant" || normalizedStatus === "Maintenance";

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 220 }}
          className="w-screen max-w-md bg-white shadow-2xl dark:bg-[#111832] dark:border-l dark:border-white/10"
        >
          <div className="flex h-full flex-col justify-between overflow-y-auto p-6">
            {/* Header */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/10">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {room.floor} Floor
                  </span>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Room {room.no}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Matching Room Image Preview */}
              <motion.div
                key={room.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-sm dark:border-white/10 dark:bg-slate-900"
              >
                <img
                  src={getRoomImage(room.type)}
                  alt={`${room.type} Room ${room.no}`}
                  className="h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                  <span className="rounded-lg bg-slate-900/70 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
                    {room.type} · {room.beds} {room.beds === 1 ? "Bed" : "Beds"}
                  </span>
                  <span className="text-xs font-medium text-slate-200">{room.floor}</span>
                </div>
              </motion.div>

              {/* Status Section */}
              <div className="mt-5 rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Current Status
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${badge.color}`}
                  >
                    <span className={`h-2 w-2 rounded-full animate-pulse ${badge.dot}`} />
                    {badge.label}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  {badge.description}
                </p>
              </div>

              {/* Room Specifications */}
              <div className="mt-6 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Room Specifications
                </h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Users size={14} /> Type
                    </span>
                    <p className="mt-1 font-semibold text-slate-800 dark:text-white">
                      {room.type} Room
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Bed size={14} /> Bed Capacity
                    </span>
                    <p className="mt-1 font-semibold text-slate-800 dark:text-white">
                      {room.beds} {room.beds === 1 ? "Bed" : "Beds"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <DollarSign size={14} /> Monthly Rent
                    </span>
                    <p className="mt-1 font-semibold text-slate-800 dark:text-white">
                      Rs. {Number(room.rent || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Building size={14} /> Floor
                    </span>
                    <p className="mt-1 font-semibold text-slate-800 dark:text-white">
                      {room.floor}
                    </p>
                  </div>
                </div>

                {room.description && (
                  <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="text-xs text-slate-400">Description / Notes</span>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {room.description}
                    </p>
                  </div>
                )}

                {/* Bed Occupancy & Assigned Residents */}
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Bed Occupancy
                    </h4>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {room.occupied || 0}/{room.beds} occupied
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {(room.bedSlots || []).map((bed) => (
                      <div
                        key={bed.bedNo}
                        className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-white/5"
                      >
                        <span className="font-semibold text-slate-800 dark:text-white">
                          {bed.bedNo}
                        </span>
                        {bed.isVacant ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            Vacant
                          </span>
                        ) : (
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {bed.studentName || "Occupied"}
                            {bed.studentRollNo ? ` (${bed.studentRollNo})` : ""}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Room Status Transitions */}
              <div className="mt-7 border-t border-slate-200/80 pt-5 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Room Status Transitions
                  </h4>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Update the room lifecycle status based on current occupancy and maintenance needs.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {transitionActions.map((item) => {
                    const isAllowed = allowedTransitions.includes(item.action);
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.action}
                        disabled={isTransitioning}
                        onClick={() => handleAction(item)}
                        title={
                          isAllowed
                            ? `Valid transition: ${normalizedStatus} → ${item.targetState}`
                            : `Illegal transition: State pattern rejects ${normalizedStatus} → ${item.targetState}`
                        }
                        className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                          isAllowed
                            ? `${item.color} shadow-sm`
                            : "border border-slate-200 bg-slate-100/70 text-slate-400 hover:border-rose-300 hover:bg-rose-50/50 hover:text-rose-600 dark:border-white/5 dark:bg-white/5 dark:text-slate-500 dark:hover:bg-rose-950/20 dark:hover:text-rose-400"
                        }`}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                        {!isAllowed && <span className="text-[10px] opacity-70">✕</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Actions: Edit and Delete */}
            <div className="mt-8 border-t border-slate-200/80 pt-5 dark:border-white/10">
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => onEdit(room)} className="flex-1 text-xs">
                  <Edit size={14} className="mr-1.5" /> Edit Room
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => onDelete(room)}
                  disabled={!isDeletable}
                  className={`flex-1 text-xs ${
                    !isDeletable
                      ? "opacity-50 cursor-not-allowed"
                      : "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/20"
                  }`}
                  title={
                    !isDeletable
                      ? `Cannot delete room: Currently ${normalizedStatus}`
                      : "Delete room"
                  }
                >
                  <Trash2 size={14} className="mr-1.5" /> Delete Room
                </Button>
              </div>

              {!isDeletable && (
                <div className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>
                    Cannot delete room while in <b>{normalizedStatus}</b> state. Only Vacant or
                    Maintenance rooms can be removed.
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

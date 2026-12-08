import { motion } from "framer-motion";
import { AlertTriangle, Trash2, X, ShieldAlert } from "lucide-react";
import { Button } from "../../../components/ui";

export function DeleteConfirmModal({ isOpen, room, onClose, onConfirm }) {
  if (!isOpen || !room) return null;

  const isBlocked = room.status === "Occupied" || room.status === "Booked";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#111832]"
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
              isBlocked
                ? "bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"
                : "bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400"
            }`}
          >
            {isBlocked ? <ShieldAlert size={22} /> : <AlertTriangle size={22} />}
          </div>

          <div className="flex-1">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {isBlocked ? "Deletion Blocked by Business Rules" : `Delete Room ${room.no}?`}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {isBlocked ? (
                <>
                  Room <b>{room.no}</b> is currently <b>{room.status}</b>. HostelOps business rules
                  strictly prohibit deleting rooms with active residents or active allotment
                  reservations. You must check-out the resident or cancel the booking first.
                </>
              ) : (
                <>
                  Are you sure you want to permanently delete Room <b>{room.no}</b> on the{" "}
                  <b>{room.floor}</b> floor? This action removes the room from the active inventory.
                </>
              )}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-200/80 pt-4 dark:border-white/10">
          <Button variant="secondary" onClick={onClose}>
            {isBlocked ? "Dismiss" : "Cancel"}
          </Button>

          {!isBlocked && (
            <Button
              onClick={() => {
                onConfirm(room.id);
                onClose();
              }}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              <Trash2 size={14} className="mr-1.5" /> Confirm Delete
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

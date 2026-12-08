import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Plus, Edit2, Check, Trash2, AlertCircle, Layers } from "lucide-react";
import toast from "react-hot-toast";
import { Button, Input } from "../../../components/ui";

/**
 * Calculates the next unused positive floor number.
 * Handles existing floors, gaps in numbering, and guarantees uniqueness.
 */
export function getNextUnusedFloorNumber(floorConfigurations = [], floors = []) {
  const existingNumbers = new Set();
  (floorConfigurations || []).forEach((f) => {
    const n = Number(f.floorNumber);
    if (Number.isInteger(n) && n >= 1) existingNumbers.add(n);
  });
  (floors || []).forEach((name) => {
    const match = String(name).match(/\d+/);
    if (match) {
      const n = parseInt(match[0], 10);
      if (Number.isInteger(n) && n >= 1) existingNumbers.add(n);
    }
  });

  let candidate = 1;
  while (existingNumbers.has(candidate)) {
    candidate++;
  }
  return candidate;
}

export function ManageFloorsModal({
  isOpen,
  onClose,
  floors = [],
  floorConfigurations = [],
  roomCountsByFloor = {},
  onAddFloor,
  onUpdateFloor,
  onRenameFloor,
  onDeleteFloor,
}) {
  const [newFloorName, setNewFloorName] = useState("");
  const [newFloorNumber, setNewFloorNumber] = useState(() =>
    getNextUnusedFloorNumber(floorConfigurations, floors)
  );
  const [newWing, setNewWing] = useState("Disbuddies Hostel North");
  const [newRoomCapacity, setNewRoomCapacity] = useState(20);
  const [editingFloor, setEditingFloor] = useState(null);
  const [renamedValue, setRenamedValue] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      const nextNum = getNextUnusedFloorNumber(floorConfigurations, floors);
      setNewFloorNumber(nextNum);
      if (!newFloorName || newFloorName.startsWith("Floor ")) {
        setNewFloorName(`Floor ${nextNum}`);
      }
      setError("");
    }
  }, [isOpen, floorConfigurations, floors]);

  if (!isOpen) return null;

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    const name = newFloorName.trim();
    if (!name) {
      setError("Please enter a floor name.");
      return;
    }

    const num = Number(newFloorNumber);
    if (!Number.isInteger(num) || num < 0) {
      setError("Please enter a valid floor number (0 or higher).");
      return;
    }

    const capacity = Number(newRoomCapacity);
    if (!Number.isInteger(capacity) || capacity < 1) {
      setError("Room capacity must be at least 1.");
      return;
    }

    // Client-side duplicate check
    const duplicate = (floorConfigurations || []).some(
      (f) => Number(f.floorNumber) === num
    );
    if (duplicate) {
      setError(`Floor number ${num} already exists. Please choose a different floor number.`);
      return;
    }

    try {
      await onAddFloor({
        name,
        floorNumber: num,
        wing: newWing || "Disbuddies Hostel North",
        roomCapacity: capacity,
      });
      toast.success(`Floor '${name}' added successfully!`);
      const updatedConfigs = [...(floorConfigurations || []), { floorNumber: num }];
      const nextNum = getNextUnusedFloorNumber(updatedConfigs, floors);
      setNewFloorName(`Floor ${nextNum}`);
      setNewFloorNumber(nextNum);
      setNewRoomCapacity(20);
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Failed to add floor.";
      setError(message);
    }
  };

  const startRename = (floor) => {
    setEditingFloor(floor);
    setRenamedValue(floor);
    setError("");
  };

  const saveRename = async (oldName) => {
    setError("");
    const trimmed = renamedValue.trim();
    if (!trimmed) {
      setError("Floor name cannot be empty.");
      return;
    }
    if (trimmed === oldName) {
      setEditingFloor(null);
      return;
    }

    try {
      await onRenameFloor(oldName, trimmed);
      toast.success(`Floor renamed from '${oldName}' to '${trimmed}'!`);
      setEditingFloor(null);
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Failed to rename floor.";
      setError(message);
    }
  };

  const handleDelete = async (floor) => {
    setError("");
    const count = roomCountsByFloor[floor] || 0;
    if (count > 0) {
      setError(
        `Cannot delete '${floor}': It currently contains ${count} room(s). Move or delete rooms first.`,
      );
      return;
    }

    try {
      const configuration = floorConfigurations.find((item) => item.name === floor);
      await onDeleteFloor(configuration?._id || floor);
      toast.success(`Floor '${floor}' deleted successfully!`);
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Failed to delete floor.";
      setError(message);
    }
  };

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
        className="relative w-full max-w-xl rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#111832]"
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              <Layers size={20} />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Floor Management
              </h2>
              <p className="text-xs text-slate-500">
                Add, rename, or remove floors and configure room quotas.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:bg-rose-950/30 dark:text-rose-400">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Add floor form */}
        <form onSubmit={handleAdd} className="mt-5 grid gap-2 sm:grid-cols-[1fr_80px_110px_80px_auto]">
          <div className="flex-1">
            <input
              type="text"
              value={newFloorName}
              onChange={(e) => setNewFloorName(e.target.value)}
              placeholder="e.g. Floor 3, Basement..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </div>
          <input
            type="number"
            min="0"
            value={newFloorNumber}
            onChange={(e) => setNewFloorNumber(e.target.value)}
            aria-label="Floor number"
            placeholder="Level"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
          <select
            value={newWing}
            onChange={(e) => setNewWing(e.target.value)}
            aria-label="Hostel Wing"
            className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm text-slate-900 outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
          >
            <option value="Disbuddies Hostel North">Disbuddies Hostel North</option>
          </select>
          <input
            type="number"
            min="1"
            value={newRoomCapacity}
            onChange={(e) => setNewRoomCapacity(e.target.value)}
            aria-label="Target number of rooms"
            placeholder="Rooms"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
          <Button type="submit" className="shrink-0 text-xs">
            <Plus size={15} className="mr-1" /> Add Floor
          </Button>
        </form>

        {/* Existing floors list */}
        <div className="mt-5 space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Current Floors ({floors.length})
          </h4>
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {floors.map((floor) => {
              const count = roomCountsByFloor[floor] || 0;
              const configuration = floorConfigurations.find((item) => item.name === floor);
              const isEditing = editingFloor === floor;

              return (
                <div
                  key={floor}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition dark:border-white/10 dark:bg-white/5"
                >
                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-2 mr-2">
                      <input
                        autoFocus
                        value={renamedValue}
                        onChange={(e) => setRenamedValue(e.target.value)}
                        className="w-full rounded-lg border border-indigo-400 bg-white px-2.5 py-1 text-sm outline-none dark:bg-white/10 dark:text-white"
                      />
                      <button
                        onClick={() => saveRename(floor)}
                        className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                        title="Save name"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        onClick={() => setEditingFloor(null)}
                        className="rounded-lg border bg-white p-1.5 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5"
                        title="Cancel"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 dark:text-white">{floor}</span>
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
                        {!configuration?.wing ||
                        configuration.wing === "Wing-A" ||
                        configuration.wing === "North Wing"
                          ? "Disbuddies Hostel North"
                          : configuration.wing}
                      </span>
                      <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        {count} / {configuration?.roomCapacity || 0} rooms
                      </span>
                    </div>
                  )}

                  {!isEditing && (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={count || 1}
                        defaultValue={configuration?.roomCapacity || Math.max(count, 1)}
                        aria-label={`${floor} target rooms`}
                        className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-white/10 dark:bg-white/5 dark:text-white"
                        onBlur={async (event) => {
                          const roomCapacity = Number(event.target.value);
                          if (configuration && roomCapacity !== configuration.roomCapacity) {
                            try {
                              await onUpdateFloor(configuration._id, { roomCapacity });
                              toast.success(`${floor} target updated.`);
                            } catch (err) {
                              const message =
                                err.response?.data?.message ||
                                err.message ||
                                "Failed to update room target.";
                              setError(message);
                            }
                          }
                        }}
                      />
                      <button
                        onClick={() => startRename(floor)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                        title="Rename floor"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(floor)}
                        disabled={count > 0}
                        className={`rounded-lg p-1.5 transition ${
                          count > 0
                            ? "cursor-not-allowed opacity-30 text-slate-400"
                            : "text-rose-500 hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-950/40"
                        }`}
                        title={
                          count > 0
                            ? `Cannot delete: contains ${count} room(s)`
                            : "Delete empty floor"
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-200/80 pt-4 dark:border-white/10">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
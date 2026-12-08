import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Bed, Building, DollarSign, Users, AlertCircle } from "lucide-react";
import { Button, Input } from "../../../components/ui";

const defaultRents = {
  Single: 18000,
  Double: 12000,
  Triple: 9000,
};

const defaultBeds = {
  Single: 1,
  Double: 2,
  Triple: 3,
};

export function RoomFormModal({ isOpen, onClose, onSubmit, initialData = null, floors = [] }) {
  const isEdit = Boolean(initialData);

  const [no, setNo] = useState("");
  const [floor, setFloor] = useState(floors[0] || "Ground");
  const [type, setType] = useState("Single");
  const [beds, setBeds] = useState(1);
  const [rent, setRent] = useState(18000);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Vacant");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setNo(initialData.no || "");
      setFloor(initialData.floor || floors[0] || "Ground");
      setType(initialData.type || "Single");
      setBeds(initialData.beds || 1);
      setRent(initialData.rent || 18000);
      setDescription(initialData.description || "");
      setStatus(initialData.status || "Vacant");
      setErrors({});
    } else {
      setNo("");
      setFloor(floors[0] || "Ground");
      setType("Single");
      setBeds(1);
      setRent(18000);
      setDescription("");
      setStatus("Vacant");
      setErrors({});
    }
  }, [initialData, floors, isOpen]);

  if (!isOpen) return null;

  const handleTypeChange = (newType) => {
    setType(newType);
    if (!isEdit) {
      setBeds(defaultBeds[newType] || 1);
      setRent(defaultRents[newType] || 12000);
    }
  };

  const validate = () => {
    const errs = {};
    if (!no.trim()) {
      errs.no = "Room number is required.";
    }
    if (!floor) {
      errs.floor = "Please select a floor.";
    }
    if (!beds || Number(beds) <= 0) {
      errs.beds = "Bed capacity must be at least 1.";
    }
    if (!rent || Number(rent) <= 0) {
      errs.rent = "Rent must be a positive amount.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      onSubmit({
        no: no.trim(),
        floor,
        type,
        beds: Number(beds),
        rent: Number(rent),
        description: description.trim(),
        status,
      });
      onClose();
    } catch (err) {
      setErrors({ form: err.message || "Failed to save room." });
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
        className="relative w-full max-w-lg rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#111832]"
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/10">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isEdit ? `Edit Room ${initialData.no}` : "Add New Room"}
            </h2>
            <p className="text-xs text-slate-500">
              {isEdit
                ? "Update room specifications and capacity details."
                : "Create a new room in the hostel inventory."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {errors.form && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:bg-rose-950/30 dark:text-rose-400">
            <AlertCircle size={16} />
            <span>{errors.form}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Input
                label="Room Number *"
                value={no}
                onChange={(e) => setNo(e.target.value)}
                placeholder="e.g. 101, 204B"
                error={errors.no}
              />
            </div>
            <div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Floor *
                </span>
                <select
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  {floors.map((f) => (
                    <option key={f} value={f}>
                      {f} Floor
                    </option>
                  ))}
                </select>
                {errors.floor && (
                  <span className="mt-1 block text-xs text-rose-500">{errors.floor}</span>
                )}
              </label>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Room Type
                </span>
                <select
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <option value="Single">Single</option>
                  <option value="Double">Double</option>
                  <option value="Triple">Triple</option>
                </select>
              </label>
            </div>

            <div>
              <Input
                label="Beds *"
                type="number"
                min="1"
                max="10"
                value={beds}
                onChange={(e) => setBeds(e.target.value)}
                error={errors.beds}
              />
            </div>

            <div>
              <Input
                label="Rent (Rs/mo) *"
                type="number"
                step="500"
                min="1000"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                error={errors.rent}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Description / Facilities (Optional)
              </span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Balcony facing, attached washroom, study desks..."
                rows="2"
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </label>
          </div>

          {/* Initial Status (only on Add) */}
          {!isEdit && (
            <div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Initial Status
                </span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <option value="Vacant">Vacant (Ready)</option>
                  <option value="Maintenance">Under Maintenance</option>
                </select>
              </label>
            </div>
          )}

          {isEdit && (
            <p className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-500 dark:bg-white/5">
              ℹ️ Room status (<b>{initialData.status}</b>) is protected and can only be updated
              from the room details drawer.
            </p>
          )}

          <div className="flex justify-end gap-2.5 border-t border-slate-200/80 pt-4 dark:border-white/10">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? "Save Changes" : "Create Room"}</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

import { motion } from "framer-motion";
import { Checkbox } from "../../../../components/ui";
export function ReviewStep({ data, update, edit, error }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <div className="rounded-2xl bg-slate-50 p-4 text-sm dark:bg-white/5">
        <div className="flex justify-between">
          <b>Account</b>
          <button onClick={() => edit(1)} className="text-indigo-600">
            Edit
          </button>
        </div>
        <p className="mt-2">
          {data.name}
          <br />
          {data.email}
        </p>
      </div>
      <div className="rounded-2xl bg-slate-50 p-4 text-sm dark:bg-white/5">
        <div className="flex justify-between">
          <b>Student details</b>
          <button onClick={() => edit(2)} className="text-indigo-600">
            Edit
          </button>
        </div>
        <p className="mt-2">
          {data.rollNo || "—"} · {data.department || "—"}
          <br />
          {data.roomType} room · {data.floorPref || "—"}
          <br />
          {data.billingCategory}
        </p>
      </div>
      <Checkbox
        label="I agree to the hostel terms and privacy policy."
        checked={data.terms}
        onChange={(e) => update("terms", e.target.checked)}
      />
      {error && <p className="text-xs text-rose-500">{error}</p>}
    </motion.div>
  );
}

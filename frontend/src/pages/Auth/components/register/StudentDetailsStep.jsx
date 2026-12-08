import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BedDouble, Building2, DoorOpen } from "lucide-react";
import { Input } from "../../../../components/ui";
import { messService } from "../../../../services/messService";
const rooms = [
  { name: "Single", icon: DoorOpen, text: "Private, focused space" },
  { name: "Double", icon: BedDouble, text: "Balanced shared living" },
  { name: "Triple", icon: Building2, text: "Social and practical" },
];
const floors = ["Ground Floor", "First Floor", "Second Floor"];
export function StudentDetailsStep({ data, update, errors }) {
  const [plans, setPlans] = useState([]);
  const [plansError, setPlansError] = useState("");

  useEffect(() => {
    messService.getPlans().then(setPlans).catch(() => setPlansError("Mess plans are currently unavailable."));
  }, []);
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Phone"
          value={data.phone}
          onChange={(e) => update("phone", e.target.value)}
          error={errors.phone}
        />
        <Input
          label="Roll number"
          value={data.rollNo}
          onChange={(e) => update("rollNo", e.target.value)}
          error={errors.rollNo}
        />
      </div>
      <label className="block text-sm font-medium">
        Department
        <select
          value={data.department}
          onChange={(e) => update("department", e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2.5 dark:border-white/10 dark:bg-white/5"
        >
          <option value="">Choose department</option>
          <option>Computer Science</option>
          <option>Software Engineering</option>
          <option>Business Administration</option>
        </select>
        {errors.department && <span className="text-xs text-rose-500">{errors.department}</span>}
      </label>
      <div>
        <p className="text-sm font-medium">Gender</p>
        <div className="mt-2 flex gap-2">
          {["Female", "Male", "Prefer not to say"].map((value) => (
            <button
              type="button"
              onClick={() => update("gender", value)}
              className={`rounded-xl px-3 py-2 text-sm ${data.gender === value ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-white/10"}`}
              key={value}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium">Preferred room</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {rooms.map((room) => {
            const Icon = room.icon;
            return (
              <button
                type="button"
                key={room.name}
                onClick={() => update("roomType", room.name)}
                className={`rounded-xl border p-3 text-left transition ${data.roomType === room.name ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 dark:border-white/10"}`}
              >
                <Icon size={18} className="text-indigo-600" />
                <b className="mt-2 block text-sm">{room.name}</b>
                <span className="text-xs text-slate-500">{room.text}</span>
              </button>
            );
          })}
        </div>
        {errors.roomType && <span className="mt-1 block text-xs text-rose-500">{errors.roomType}</span>}
      </div>
      <div>
        <p className="text-sm font-medium">Preferred floor</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {floors.map((floor) => (
            <button
              type="button"
              key={floor}
              onClick={() => update("floorPref", floor)}
              className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${data.floorPref === floor ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300" : "border-slate-200 dark:border-white/10"}`}
            >
              {floor}
            </button>
          ))}
        </div>
        {errors.floorPref && <span className="mt-1 block text-xs text-rose-500">{errors.floorPref}</span>}
      </div>
      <div>
        <p className="text-sm font-medium">Billing preference</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {["Room Only", "Room + Mess"].map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => {
                update("billingCategory", choice);
                if (choice === "Room Only") update("messPlanId", "");
              }}
              className={`rounded-xl border p-3 text-left text-sm font-semibold ${data.billingCategory === choice ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200" : "border-slate-200 dark:border-white/10"}`}
            >
              {choice}
              <span className="mt-1 block text-xs font-normal text-slate-500">
                {choice === "Room Only" ? "Room rent without a mess subscription." : "Room rent plus a selected monthly mess plan."}
              </span>
            </button>
          ))}
        </div>
      </div>
      {data.billingCategory === "Room + Mess" && (
        <div>
          <p className="text-sm font-medium">Choose your Mess plan</p>
          <p className="mt-1 text-xs text-slate-500">Review the complete weekly menu before selecting a plan.</p>
          {plansError && <p className="mt-2 text-xs text-rose-500">{plansError}</p>}
          <div className="mt-3 space-y-3">
            {plans.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => update("messPlanId", plan.id)}
                className={`w-full rounded-2xl border p-4 text-left ${data.messPlanId === plan.id ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 dark:border-white/10"}`}
              >
                <div className="flex items-center justify-between">
                  <b>{plan.name}</b>
                  <span className="text-sm font-bold text-indigo-600">Rs. {Number(plan.monthlyFee).toLocaleString()}/month</span>
                </div>
                <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                  {Object.entries(plan.days || {}).map(([day, meals]) => (
                    <div key={day} className="rounded-lg bg-white/70 p-2 dark:bg-white/5">
                      <b>{day.slice(0, 3)}</b>
                      <span className="mt-1 block">B: {meals.breakfast}</span>
                      <span className="block">L: {meals.lunch}</span>
                      <span className="block">D: {meals.dinner}</span>
                    </div>
                  ))}
                </div>
              </button>
            ))}
          </div>
          {errors.messPlanId && <span className="mt-1 block text-xs text-rose-500">{errors.messPlanId}</span>}
        </div>
      )}
    </motion.div>
  );
}

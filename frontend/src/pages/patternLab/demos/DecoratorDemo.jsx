import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Layers, Check, RotateCcw, Box } from "lucide-react";
import {
  BaseBill,
  LateFeeDecorator,
  GuestMealDecorator,
  LaundryDecorator,
  DiscountDecorator,
} from "../../../patterns/structural/decorator";
import { Button, Card } from "../../../components/ui";

export function DecoratorDemo() {
  const [activeDecorators, setActiveDecorators] = useState({
    lateFee: false,
    guestMeals: false,
    laundry: false,
    discount: false,
  });

  // Re-compose bill wrapping dynamically
  const decoratedBill = useMemo(() => {
    let bill = new BaseBill(12000, "Standard Double Room Rent");

    if (activeDecorators.lateFee) {
      bill = new LateFeeDecorator(bill);
    }
    if (activeDecorators.guestMeals) {
      bill = new GuestMealDecorator(bill);
    }
    if (activeDecorators.laundry) {
      bill = new LaundryDecorator(bill);
    }
    if (activeDecorators.discount) {
      bill = new DiscountDecorator(bill);
    }

    return bill;
  }, [activeDecorators]);

  const toggle = (key) => {
    setActiveDecorators((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleReset = () => {
    setActiveDecorators({
      lateFee: false,
      guestMeals: false,
      laundry: false,
      discount: false,
    });
  };

  const chain = decoratedBill.getDecoratorChain();

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Decorator: Dynamic Bill Feature Wrapping
          </h3>
          <p className="text-xs text-slate-500">
            Stack and unstack elective charges dynamically. Notice how decorators wrap around the
            core BaseBill object like layers of an onion.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Checkboxes for Decorators */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 cursor-pointer dark:border-white/10">
          <input
            type="checkbox"
            checked={activeDecorators.lateFee}
            onChange={() => toggle("lateFee")}
            className="h-4 w-4 rounded accent-indigo-600"
          />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            LateFee (+1.5k)
          </span>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 cursor-pointer dark:border-white/10">
          <input
            type="checkbox"
            checked={activeDecorators.guestMeals}
            onChange={() => toggle("guestMeals")}
            className="h-4 w-4 rounded accent-indigo-600"
          />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            GuestMeals (+800)
          </span>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 cursor-pointer dark:border-white/10">
          <input
            type="checkbox"
            checked={activeDecorators.laundry}
            onChange={() => toggle("laundry")}
            className="h-4 w-4 rounded accent-indigo-600"
          />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Laundry (+1.2k)
          </span>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 cursor-pointer dark:border-white/10">
          <input
            type="checkbox"
            checked={activeDecorators.discount}
            onChange={() => toggle("discount")}
            className="h-4 w-4 rounded accent-indigo-600"
          />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            MeritWaiver (-2k)
          </span>
        </label>
      </div>

      {/* Itemized Calculation Summary */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-slate-900 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Itemized Description Chain:
          </span>
          <span className="font-display text-xl font-bold text-emerald-600 dark:text-emerald-400">
            Rs. {decoratedBill.getCost().toLocaleString()}
          </span>
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
          {decoratedBill.getDescription()}
        </p>
      </div>

      {/* Visualized Wrapper Chain as Nested Boxes */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Runtime Nested Decorator Wrappers:
        </h4>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/20">
          <div className="flex flex-wrap items-center gap-2">
            {chain.map((c, idx) => (
              <motion.div
                key={idx}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`rounded-xl border px-3 py-1 text-xs font-mono font-bold shadow-sm ${
                  c === "BaseBill"
                    ? "bg-indigo-600 text-white border-indigo-700"
                    : "bg-white text-indigo-700 border-indigo-300 dark:bg-slate-800 dark:text-indigo-300"
                }`}
              >
                {idx === 0 ? "Core:" : `Wrapper #${idx}:`} {c}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default DecoratorDemo;

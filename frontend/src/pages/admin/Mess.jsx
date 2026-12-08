import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Utensils,
  Copy,
  Edit3,
  DollarSign,
  Sparkles,
  CheckCircle,
  X,
  Coffee,
  Sun,
  Moon,
  Leaf,
  Flame,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card, Tabs } from "../../components/ui";
import { SmartImage } from "../../components/ui/SmartImage";
import { useMess } from "../../store";
import { getMealImage, resolveMealPhoto } from "../../lib/mealImages";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEAL_TYPES = [
  { id: "breakfast", label: "Breakfast", icon: Coffee, time: "7:30 AM - 9:30 AM" },
  { id: "lunch", label: "Lunch", icon: Sun, time: "12:30 PM - 2:30 PM" },
  { id: "dinner", label: "Dinner", icon: Moon, time: "7:30 PM - 9:30 PM" },
];

export function Mess() {
  const { data: messData, actions } = useMess();
  const [activeDay, setActiveDay] = useState("Monday");
  const [activePlanSlug, setActivePlanSlug] = useState("standard");
  const [planName, setPlanName] = useState("");
  const [planFee, setPlanFee] = useState(0);

  // Meal Edit modal state
  const [editingMeal, setEditingMeal] = useState(null); // { day, mealType, dish, items, calories, isVeg, photo }

  // Rates panel states
  const [baseRate, setBaseRate] = useState(messData?.monthlyEstimate || 5200);
  const [breakfastRate, setBreakfastRate] = useState(messData?.rates?.breakfast || 180);
  const [lunchRate, setLunchRate] = useState(messData?.rates?.lunch || 220);
  const [dinnerRate, setDinnerRate] = useState(messData?.rates?.dinner || 280);

  // Prototype Clone Modal state
  const [showCloneModal, setShowCloneModal] = useState(false);

  const activePlan = useMemo(
    () => messData?.plans?.find((plan) => plan.slug === activePlanSlug) || messData?.plans?.[0],
    [activePlanSlug, messData?.plans],
  );
  const daysMenu = activePlan?.days || messData?.days || {};
  const currentDayMenu = daysMenu[activeDay] || {};
  const guestMeals = messData?.guestMeals || [];

  useEffect(() => {
    if (!activePlan) return;
    setActivePlanSlug(activePlan.slug);
    setPlanName(activePlan.name);
    setPlanFee(activePlan.monthlyFee);
  }, [activePlan]);

  const handleGuestMealStatus = async (request, status) => {
    try {
      await actions.updateGuestMealStatus(request.id, status);
      toast.success(`Guest meal request ${status.toLowerCase()}.`);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Unable to update guest meal request.");
    }
  };

  const handleSaveMeal = async () => {
    if (!editingMeal?.dish?.trim()) {
      toast.error("Please enter a valid dish name.");
      return;
    }

    try {
      const type = editingMeal.mealType.toLowerCase();
      const existing = currentDayMenu.details || {};
      await actions.updatePlanDay(activePlan.slug, editingMeal.day, {
        breakfast: existing.breakfast,
        lunch: existing.lunch,
        dinner: existing.dinner,
        [type]: {
        dish: editingMeal.dish.trim(),
        items: Array.isArray(editingMeal.items)
          ? editingMeal.items
          : String(editingMeal.items || editingMeal.dish.trim())
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
        calories: Number(editingMeal.calories) || 500,
        veg: Boolean(editingMeal.isVeg),
        photo: resolveMealPhoto(editingMeal.dish.trim(), editingMeal.mealType),
        },
      });
      toast.success(`${editingMeal.mealType} menu updated for ${editingMeal.day}!`);
      setEditingMeal(null);
    } catch (err) {
      toast.error(err.message || "Failed to update meal");
    }
  };

  const handleSavePlan = async () => {
    if (!planName.trim() || Number(planFee) <= 0) {
      toast.error("Plan name and monthly price are required.");
      return;
    }
    try {
      await actions.updatePlan(activePlan.slug, { name: planName.trim(), monthlyFee: Number(planFee) });
      toast.success("Mess plan saved. Existing subscription fees remain unchanged.");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Unable to save mess plan.");
    }
  };

  const handleSaveRates = async () => {
    try {
      await actions.updateRates({
        baseRate: Number(baseRate),
        breakfastRate: Number(breakfastRate),
        lunchRate: Number(lunchRate),
        dinnerRate: Number(dinnerRate),
      });
      toast.success("Dining fee rates and monthly base updated.");
    } catch (err) {
      toast.error(err.message || "Failed to update rates");
    }
  };

  const handleConfirmClone = async () => {
    try {
      // Prototype deep clone simulation
      const clonedTemplate = JSON.parse(JSON.stringify(daysMenu));
      // Apply slight variation to show prototype inheritance
      if (clonedTemplate.Sunday) {
        clonedTemplate.Sunday.dinner = "Special Roast Chicken & Kheer (Cloned Cycle)";
      }
      await actions.cloneLastMonthMenu(clonedTemplate);
      toast.success("Menu cloned successfully using Prototype pattern template!");
      setShowCloneModal(false);
    } catch (err) {
      toast.error(err.message || "Clone failed");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <header className="rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-7 text-white shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Dining & Kitchen Command
              </span>
            </div>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Mess & Dietary Administration
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-indigo-100">
              Manage weekly dining schedule, meal calories, dietary flags, and clone previous month
              cycles.
            </p>
          </div>

          <Button
            onClick={() => setShowCloneModal(true)}
            className="bg-white text-indigo-700 shadow-glow hover:bg-indigo-50"
          >
            <Copy size={16} className="mr-1.5" /> Copy Last Month Menu
          </Button>
        </div>
      </header>

      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid flex-1 gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Plan name
              <input
                value={planName}
                onChange={(event) => setPlanName(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Monthly price (Rs.)
              <input
                type="number"
                min="1"
                value={planFee}
                onChange={(event) => setPlanFee(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </label>
          </div>
          <Button onClick={handleSavePlan} disabled={!activePlan}>Save plan details</Button>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {(messData?.plans || []).map((plan, idx) => (
            <motion.button
              key={plan.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.2 }}
              whileHover={{ y: -2 }}
              onClick={() => setActivePlanSlug(plan.slug)}
              className={`rounded-2xl border p-4 text-left transition ${
                activePlan?.slug === plan.slug
                  ? "border-indigo-500 bg-indigo-50 shadow-sm dark:border-indigo-400 dark:bg-indigo-500/10"
                  : "border-slate-200 hover:border-indigo-200 dark:border-white/10"
              }`}
            >
              <p className="font-display font-bold text-slate-900 dark:text-white">{plan.name}</p>
              <p className="mt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-300">Rs. {Number(plan.monthlyFee).toLocaleString()}/month</p>
              <p className="mt-1 text-xs text-slate-500">7-day breakfast, lunch and dinner menu</p>
            </motion.button>
          ))}
        </div>
      </Card>

      {/* Day Selector Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 dark:border-white/10">
        <div className="relative flex overflow-x-auto rounded-2xl bg-slate-100 p-1.5 dark:bg-white/5">
          {DAYS.map((d) => {
            const isActive = activeDay === d;
            return (
              <button
                key={d}
                onClick={() => setActiveDay(d)}
                className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap ${
                  isActive
                    ? "text-indigo-600 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeDayTab"
                    className="absolute inset-0 rounded-xl bg-white shadow-soft dark:bg-white/10"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  />
                )}
                <span className="relative z-10">{d}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-400 hidden sm:inline">
          Active Plan:{" "}
          <b className="text-slate-700 dark:text-slate-200">
            {activePlan?.name || "Standard"} · Rs. {Number(activePlan?.monthlyFee || 0).toLocaleString()}/month
          </b>
        </span>
      </div>

      {/* 3-Meal Cards Grid for Active Day */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {MEAL_TYPES.map((meal) => {
          const Icon = meal.icon;
          const dishText = currentDayMenu[meal.id] || "Standard Dining Dish";
          const details = currentDayMenu.details?.[meal.id] || {
            dish: dishText,
            items: dishText,
            calories: meal.id === "breakfast" ? 420 : meal.id === "lunch" ? 580 : 640,
            isVeg: meal.id === "lunch",
            photo: "",
          };
          const mealPhoto = getMealImage(details.photo, details.dish || dishText, meal.id);

          return (
            <Card
              key={meal.id}
              className="overflow-hidden p-0 flex flex-col justify-between hover:shadow-soft"
            >
              <div>
                <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-white/5">
                  <img
                    src={mealPhoto}
                    alt={details.dish || meal.label}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-slate-900/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
                    <Icon size={13} />
                    <span>{meal.label}</span>
                  </div>

                  {(details.veg ?? details.isVeg) && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                      <Leaf size={11} /> Vegetarian
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{meal.time}</span>
                    <span className="flex items-center gap-1 text-amber-600 font-semibold">
                      <Flame size={12} /> {details.calories} kcal
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {details.dish}
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-2">{details.items}</p>
                </div>
              </div>

              <div className="border-t border-slate-100 p-4 dark:border-white/5">
                <Button
                  variant="secondary"
                  onClick={() =>
                    setEditingMeal({
                      day: activeDay,
                      mealType: meal.id,
                      dish: details.dish,
                      items: details.items,
                      calories: details.calories,
                      isVeg: details.veg ?? details.isVeg,
                      photo: mealPhoto,
                    })
                  }
                  className="w-full text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/20"
                >
                  <Edit3 size={14} className="mr-1.5" /> Edit {meal.label}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Rates Panel with live monthly estimate */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Dining Rates & Monthly Billing Policy
            </h2>
            <p className="text-xs text-slate-500">
              Configured dining rates automatically feed into monthly bill generation and student
              ledger deductions.
            </p>
          </div>

          <Button onClick={handleSaveRates} className="bg-indigo-600 text-white shadow-soft">
            Save Rate Rules
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Base Monthly Plan
            </span>
            <div className="relative mt-2">
              <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">Rs.</span>
              <input
                type="number"
                value={baseRate}
                onChange={(e) => setBaseRate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-2 text-sm font-bold text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Breakfast Rate
            </span>
            <div className="relative mt-2">
              <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">Rs.</span>
              <input
                type="number"
                value={breakfastRate}
                onChange={(e) => setBreakfastRate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-2 text-sm font-bold text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Lunch Rate
            </span>
            <div className="relative mt-2">
              <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">Rs.</span>
              <input
                type="number"
                value={lunchRate}
                onChange={(e) => setLunchRate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-2 text-sm font-bold text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Dinner Rate
            </span>
            <div className="relative mt-2">
              <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">Rs.</span>
              <input
                type="number"
                value={dinnerRate}
                onChange={(e) => setDinnerRate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-2 text-sm font-bold text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/10">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Guest Meal Requests
            </h2>
            <p className="text-xs text-slate-500">Review student guest meal bookings from MongoDB.</p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            {guestMeals.length} total
          </span>
        </div>
        <div className="mt-4 space-y-3">
          {guestMeals.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center dark:border-white/10">
              <Utensils size={26} className="mx-auto text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-xs font-semibold text-slate-500">No guest meal requests yet.</p>
            </div>
          ) : (
            guestMeals.map((request, idx) => {
              const statusCls =
                request.status === "Approved"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                  : request.status === "Rejected"
                    ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300";
              return (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.2), duration: 0.2 }}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 p-4 text-sm transition hover:border-indigo-200 dark:border-white/10 dark:hover:border-indigo-500/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {request.student} <span className="text-slate-400">· {request.rollNo}</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {request.date} · {request.meal} · {request.count} guest(s) · Rs. {request.cost}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <motion.span
                      key={request.status}
                      initial={{ scale: 0.9, opacity: 0.7 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.18 }}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusCls}`}
                    >
                      {request.status}
                    </motion.span>
                    {request.status === "Pending" && (
                      <>
                        <Button size="sm" onClick={() => handleGuestMealStatus(request, "Approved")}>
                          Approve
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => handleGuestMealStatus(request, "Rejected")}>
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </Card>

      {/* Edit Meal Modal */}
      <AnimatePresence>
        {editingMeal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingMeal(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white capitalize">
                  Edit {editingMeal.day} {editingMeal.mealType}
                </h3>
                <button
                  onClick={() => setEditingMeal(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/10">
                <img
                  src={getMealImage(editingMeal.photo, editingMeal.dish, editingMeal.mealType)}
                  alt={editingMeal.dish || editingMeal.mealType}
                  className="h-36 w-full object-cover"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Dish Name
                </label>
                <input
                  type="text"
                  value={editingMeal.dish}
                  onChange={(e) => {
                    const nextDish = e.target.value;
                    setEditingMeal((prev) => ({
                      ...prev,
                      dish: nextDish,
                      photo: resolveMealPhoto(nextDish, prev.mealType),
                    }));
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Included Course Items
                </label>
                <input
                  type="text"
                  value={editingMeal.items}
                  onChange={(e) => setEditingMeal((prev) => ({ ...prev, items: e.target.value }))}
                  placeholder="e.g. Basmati Rice, Raita, Salad, Gulab Jamun"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Estimated Calories (kcal)
                  </label>
                  <input
                    type="number"
                    value={editingMeal.calories}
                    onChange={(e) =>
                      setEditingMeal((prev) => ({ ...prev, calories: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-slate-200 p-2.5 dark:border-white/10">
                    <input
                      type="checkbox"
                      checked={editingMeal.isVeg}
                      onChange={(e) =>
                        setEditingMeal((prev) => ({ ...prev, isVeg: e.target.checked }))
                      }
                      className="h-4 w-4 rounded accent-emerald-600"
                    />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Vegetarian Diet
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <Button variant="secondary" onClick={() => setEditingMeal(null)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveMeal} className="bg-indigo-600 text-white">
                  Save Meal
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Prototype Clone Modal */}
      <AnimatePresence>
        {showCloneModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCloneModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-4xl rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <Copy size={18} className="text-indigo-600 dark:text-indigo-400" />
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Prototype Clone: Side-by-Side Menu Comparison
                  </h3>
                </div>
                <button
                  onClick={() => setShowCloneModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="text-xs text-slate-500">
                Copy the previous month&apos;s structured dining schedule into the current cycle.
              </p>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Original Template */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-white/10">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Original Prototype (October Cycle)
                    </span>
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                      Source
                    </span>
                  </div>
                  {DAYS.slice(0, 5).map((d) => (
                    <div key={d} className="text-xs space-y-0.5">
                      <b className="text-slate-800 dark:text-slate-200">{d}:</b>
                      <p className="text-slate-500 text-[11px]">
                        L: {daysMenu[d]?.lunch || "Daal chawal"} | D:{" "}
                        {daysMenu[d]?.dinner || "Chicken karahi"}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Target Clone */}
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/20 space-y-3">
                  <div className="flex items-center justify-between border-b border-indigo-200 pb-2 dark:border-indigo-500/30">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      New Clone (November Cycle)
                    </span>
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                      Inherited
                    </span>
                  </div>
                  {DAYS.slice(0, 5).map((d) => (
                    <div key={d} className="text-xs space-y-0.5">
                      <b className="text-indigo-900 dark:text-indigo-200">{d}:</b>
                      <p className="text-indigo-700/80 dark:text-indigo-300/80 text-[11px]">
                        L: {daysMenu[d]?.lunch || "Daal chawal"} | D:{" "}
                        {daysMenu[d]?.dinner || "Chicken karahi"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setShowCloneModal(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmClone}
                  className="bg-indigo-600 text-white shadow-soft"
                >
                  <CheckCircle size={15} className="mr-1.5" /> Confirm Prototype Clone
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Mess;

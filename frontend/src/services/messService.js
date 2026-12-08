import apiClient from "../lib/apiClient";

const CYCLE = "current";
const unwrap = (response) => response.data?.data ?? response.data;

function toClientMenu(menu) {
  const days = Object.fromEntries(
    (menu?.days || []).map((day) => [
      day.day,
      {
        breakfast: day.breakfast?.dish || "",
        lunch: day.lunch?.dish || "",
        dinner: day.dinner?.dish || "",
        details: {
          breakfast: day.breakfast,
          lunch: day.lunch,
          dinner: day.dinner,
        },
      },
    ]),
  );
  return { cycle: menu?.cycle || CYCLE, days, rates: menu?.rates || {}, monthlyEstimate: menu?.rates?.monthlyFlat || 0 };
}

function toClientPlan(plan) {
  return { ...plan, id: plan._id, days: toClientMenu({ days: plan.days }).days };
}

function toServerMenu(menu) {
  return {
    days: Object.entries(menu.days || {}).map(([day, value]) => ({
      day,
      breakfast: value.details?.breakfast || { dish: value.breakfast || "Not set" },
      lunch: value.details?.lunch || { dish: value.lunch || "Not set" },
      dinner: value.details?.dinner || { dish: value.dinner || "Not set" },
    })),
    rates: menu.rates || {},
  };
}

async function currentMenu() {
  const menus = unwrap(await apiClient.get("/mess"));
  return toClientMenu(menus.find((menu) => menu.cycle === CYCLE) || menus[0]);
}

const toGuestMeal = (request) => ({
  id: request._id,
  date: new Date(request.mealDate).toISOString().slice(0, 10),
  meal: request.meal,
  count: request.guestCount,
  unitPrice: request.unitPrice,
  cost: request.totalAmount,
  status: request.status,
  student: request.studentId?.name || "Student",
  rollNo: request.studentId?.rollNo || "—",
  reviewedAt: request.reviewedAt,
});

async function save(menu) {
  return toClientMenu(unwrap(await apiClient.put(`/mess/${menu.cycle || CYCLE}`, toServerMenu(menu))));
}

export const messService = {
  async getPlans() {
    return (unwrap(await apiClient.get("/mess/plans")) || []).map(toClientPlan);
  },
  async getMessData() {
    const [menu, guestMeals, plans] = await Promise.all([
      currentMenu(),
      apiClient.get("/mess/guest-meals").then(unwrap),
      this.getPlans(),
    ]);
    const clientPlans = plans;
    const standard = clientPlans.find((plan) => plan.slug === "standard") || clientPlans[0];
    return {
      ...menu,
      ...(standard ? { plan: standard.name, monthlyEstimate: standard.monthlyFee, days: standard.days } : {}),
      plans: clientPlans,
      guestMeals: guestMeals.map(toGuestMeal),
    };
  },
  async requestGuestMeal({ date, meal, count }) {
    return toGuestMeal(unwrap(await apiClient.post("/mess/guest-meals", { date, meal, count })));
  },
  async updateGuestMealStatus(id, status) {
    return toGuestMeal(unwrap(await apiClient.patch(`/mess/guest-meals/${id}`, { status })));
  },
  async updateMeal(day, mealType, details) {
    const menu = await currentMenu();
    const type = mealType.toLowerCase();
    const current = menu.days[day] || { details: {} };
    menu.days[day] = {
      ...current,
      [type]: details.dish,
      details: { ...current.details, [type]: { ...details, veg: Boolean(details.isVeg) } },
    };
    return save(menu);
  },
  async updateRates({ breakfastRate, lunchRate, dinnerRate, baseRate }) {
    const menu = await currentMenu();
    menu.rates = {
      ...menu.rates,
      breakfast: Number(breakfastRate),
      lunch: Number(lunchRate),
      dinner: Number(dinnerRate),
      monthlyFlat: Number(baseRate),
    };
    return save(menu);
  },
  async updatePlan(slug, updates) {
    return toClientPlan(unwrap(await apiClient.patch(`/mess/plans/${slug}`, updates)));
  },
  async updatePlanDay(slug, day, meals) {
    return toClientPlan(unwrap(await apiClient.patch(`/mess/plans/${slug}/days/${day}`, meals)));
  },
  async cloneLastMonthMenu() {
    return toClientMenu(unwrap(await apiClient.post("/mess/clone", { fromCycle: "previous", toCycle: CYCLE })));
  },
};

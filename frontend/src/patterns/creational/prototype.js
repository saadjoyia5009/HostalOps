// PATTERN: Prototype | CATEGORY: Creational | ROLE: Deep Copy Cloning

export class MessMenu {
  constructor(cycleName = "October Standard Cycle", meals = null) {
    this.cycleName = cycleName;
    this.createdAt = new Date().toLocaleTimeString();
    this.meals = meals || {
      Monday: { lunch: "Chicken Pulao", dinner: "Daal Chawal", kcal: 1100, isVeg: false },
      Tuesday: { lunch: "Sabzi Roti", dinner: "Chicken Karahi", kcal: 1250, isVeg: false },
      Wednesday: {
        lunch: "Daal Mash & Salad",
        dinner: "Biryani & Raita",
        kcal: 1400,
        isVeg: false,
      },
      Thursday: { lunch: "Aloo Palak", dinner: "Beef Haleem", kcal: 1300, isVeg: false },
      Friday: { lunch: "Fish Curry", dinner: "Special Pulao", kcal: 1450, isVeg: false },
    };
  }

  updateMeal(day, mealType, newDish) {
    if (this.meals[day]) {
      this.meals[day][mealType] = newDish;
    }
  }

  // Deep clone implementation
  clone(newCycleName = "Cloned November Cycle") {
    const deepCopiedMeals = JSON.parse(JSON.stringify(this.meals));
    return new MessMenu(newCycleName, deepCopiedMeals);
  }
}

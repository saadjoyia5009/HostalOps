// PATTERN: Strategy | CATEGORY: Behavioral | ROLE: Interchangeable Dining Billing Algorithms

export class BillingStrategy {
  calculate(baseRate, mealsCount) {
    throw new Error("calculate() must be implemented");
  }
}

export class FlatBilling extends BillingStrategy {
  constructor() {
    super();
    this.name = "Flat Monthly Billing Strategy";
    this.ratePerMonth = 5200;
  }

  calculate() {
    return {
      strategyName: this.name,
      formula: "Flat fixed rate: Rs. 5,200/mo (Unlimited Dining Access)",
      total: this.ratePerMonth,
      deductions: 0,
    };
  }
}

export class PerMealBilling extends BillingStrategy {
  constructor(mealRate = 120) {
    super();
    this.name = "Per-Meal Biometric Attendance Strategy";
    this.mealRate = mealRate;
  }

  calculate(baseRate, mealsCount = 42) {
    const total = mealsCount * this.mealRate;
    return {
      strategyName: this.name,
      formula: `${mealsCount} meals consumed × Rs. ${this.mealRate}/meal`,
      total,
      mealsCount,
    };
  }
}

export class GuestBilling extends BillingStrategy {
  constructor(guestRate = 400) {
    super();
    this.name = "Guest Meal Voucher Strategy";
    this.guestRate = guestRate;
    this.baseMess = 5200;
  }

  calculate(baseRate, guestVouchers = 4) {
    const guestSubtotal = guestVouchers * this.guestRate;
    const total = this.baseMess + guestSubtotal;
    return {
      strategyName: this.name,
      formula: `Standard base Rs. ${this.baseMess} + (${guestVouchers} guest passes × Rs. ${this.guestRate})`,
      total,
      guestVouchers,
    };
  }
}

export class DiningBillingContext {
  constructor(strategy = new FlatBilling()) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  computeFee(mealsOrVouchers = 30) {
    return this.strategy.calculate(5200, mealsOrVouchers);
  }
}

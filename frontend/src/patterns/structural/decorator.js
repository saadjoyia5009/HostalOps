// PATTERN: Decorator | CATEGORY: Structural | ROLE: Dynamic Feature Composition

export class BaseBill {
  constructor(baseAmount = 12000, description = "Basic Room Rent") {
    this.baseAmount = baseAmount;
    this.description = description;
  }

  getCost() {
    return this.baseAmount;
  }

  getDescription() {
    return this.description;
  }

  getDecoratorChain() {
    return ["BaseBill"];
  }
}

class BillDecorator {
  constructor(wrappee) {
    this.wrappee = wrappee;
  }

  getCost() {
    return this.wrappee.getCost();
  }

  getDescription() {
    return this.wrappee.getDescription();
  }

  getDecoratorChain() {
    return this.wrappee.getDecoratorChain();
  }
}

export class LateFeeDecorator extends BillDecorator {
  getCost() {
    return this.wrappee.getCost() + 1500;
  }
  getDescription() {
    return `${this.wrappee.getDescription()} + 5% Late Fee Surcharge (Rs. 1,500)`;
  }
  getDecoratorChain() {
    return [...this.wrappee.getDecoratorChain(), "LateFeeDecorator"];
  }
}

export class GuestMealDecorator extends BillDecorator {
  getCost() {
    return this.wrappee.getCost() + 800;
  }
  getDescription() {
    return `${this.wrappee.getDescription()} + 2x Guest Dining Vouchers (Rs. 800)`;
  }
  getDecoratorChain() {
    return [...this.wrappee.getDecoratorChain(), "GuestMealDecorator"];
  }
}

export class LaundryDecorator extends BillDecorator {
  getCost() {
    return this.wrappee.getCost() + 1200;
  }
  getDescription() {
    return `${this.wrappee.getDescription()} + Unlimited Laundry Add-on (Rs. 1,200)`;
  }
  getDecoratorChain() {
    return [...this.wrappee.getDecoratorChain(), "LaundryDecorator"];
  }
}

export class DiscountDecorator extends BillDecorator {
  getCost() {
    return Math.max(0, this.wrappee.getCost() - 2000);
  }
  getDescription() {
    return `${this.wrappee.getDescription()} - Merit Scholarship Waiver (Rs. 2,000)`;
  }
  getDecoratorChain() {
    return [...this.wrappee.getDecoratorChain(), "DiscountDecorator"];
  }
}

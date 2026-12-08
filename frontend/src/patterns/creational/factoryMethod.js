// PATTERN: Factory Method | CATEGORY: Creational | ROLE: Dynamic Bill Instantiation

export class HostelBill {
  constructor(type, student, amount) {
    this.type = type;
    this.student = student;
    this.amount = amount;
    this.createdAt = new Date().toLocaleTimeString();
  }
}

export class RentBill extends HostelBill {
  constructor(student, amount, roomNo) {
    super("Room Rent Invoice", student, amount);
    this.roomNo = roomNo;
    this.category = "Accommodation";
    this.dueDays = 10;
  }
}

export class MessBill extends HostelBill {
  constructor(student, amount, diningPlan) {
    super("Dining & Mess Dues", student, amount);
    this.diningPlan = diningPlan;
    this.category = "Dining";
    this.includesBreakfast = true;
  }
}

export class FineBill extends HostelBill {
  constructor(student, amount, violation) {
    super("Disciplinary / Late Fine", student, amount);
    this.violation = violation;
    this.category = "Penalty";
    this.nonRefundable = true;
  }
}

export class DepositBill extends HostelBill {
  constructor(student, amount) {
    super("Refundable Security Deposit", student, amount);
    this.category = "Deposit";
    this.isRefundable = true;
  }
}

export class BillFactory {
  createBill(type, student, amount, meta = {}) {
    switch (type) {
      case "Rent":
        return new RentBill(student, amount, meta.roomNo || "Room A-204");
      case "Mess":
        return new MessBill(student, amount, meta.diningPlan || "Standard 3-Meals");
      case "Fine":
        return new FineBill(student, amount, meta.violation || "Late Payment Surcharge");
      case "Deposit":
        return new DepositBill(student, amount);
      default:
        throw new Error(`Unknown bill product type: ${type}`);
    }
  }
}

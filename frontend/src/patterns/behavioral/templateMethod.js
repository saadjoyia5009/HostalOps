// PATTERN: Template Method | CATEGORY: Behavioral | ROLE: Invariant Billing Pipeline with Overridden Hooks

export class AbstractBillingRun {
  constructor(name) {
    this.name = name;
  }

  // Invariant Template Method - fixed 5-step pipeline execution
  async runBillingPipeline(onStepExecuted) {
    const logs = [];

    // Step 1: Collect Occupants (Standard invariant step)
    const step1 = this.collectOccupants();
    logs.push(step1);
    onStepExecuted && onStepExecuted(1, step1);

    // Step 2: Compute Base Fee (Overridden Hook)
    const step2 = this.computeBaseFee();
    logs.push(step2);
    onStepExecuted && onStepExecuted(2, step2);

    // Step 3: Apply Fines & Surcharges (Overridden Hook)
    const step3 = this.applyFines();
    logs.push(step3);
    onStepExecuted && onStepExecuted(3, step3);

    // Step 4: Save Invoices into Ledger (Standard invariant step)
    const step4 = this.saveInvoices();
    logs.push(step4);
    onStepExecuted && onStepExecuted(4, step4);

    // Step 5: Notify Residents (Overridden Hook)
    const step5 = this.notifyResidents();
    logs.push(step5);
    onStepExecuted && onStepExecuted(5, step5);

    return logs;
  }

  // Invariant Step
  collectOccupants() {
    return {
      step: 1,
      name: "collectOccupants()",
      desc: "Queried Room Allotments: Retrieved 36 active student residents across 3 floors.",
      isHook: false,
    };
  }

  // Hook Step (overridden)
  computeBaseFee() {
    throw new Error("computeBaseFee() must be implemented by subclasses");
  }

  // Hook Step (overridden)
  applyFines() {
    throw new Error("applyFines() must be implemented by subclasses");
  }

  // Invariant Step
  saveInvoices() {
    return {
      step: 4,
      name: "saveInvoices()",
      desc: "Committed generated batch ledger items to storage and generated invoice hash tokens.",
      isHook: false,
    };
  }

  // Hook Step (overridden)
  notifyResidents() {
    throw new Error("notifyResidents() must be implemented by subclasses");
  }
}

export class MonthlyBillingRun extends AbstractBillingRun {
  constructor() {
    super("Monthly Regular Billing Pipeline");
  }

  computeBaseFee() {
    return {
      step: 2,
      name: "computeBaseFee() [OVERRIDDEN]",
      desc: "Monthly formula: Monthly Room Rent (Single: 18k / Double: 12k / Triple: 9k) + Flat Dining (5.2k).",
      isHook: true,
      tag: "Monthly Rates Hook",
    };
  }

  applyFines() {
    return {
      step: 3,
      name: "applyFines() [OVERRIDDEN]",
      desc: "Evaluated 5-day grace period. Applied 5% late fee surcharge on 3 overdue resident records.",
      isHook: true,
      tag: "5% Monthly Surcharge",
    };
  }

  notifyResidents() {
    return {
      step: 5,
      name: "notifyResidents() [OVERRIDDEN]",
      desc: "Dispatched monthly email voucher with 1Link 1Bill payment slip to student inbox.",
      isHook: true,
      tag: "Email & In-App Voucher",
    };
  }
}

export class SemesterBillingRun extends AbstractBillingRun {
  constructor() {
    super("Semester Lumpsum Billing Pipeline");
  }

  computeBaseFee() {
    return {
      step: 2,
      name: "computeBaseFee() [OVERRIDDEN]",
      desc: "Semester formula: 5-Month Advance Bundle with 10% seasonal discount + security deposit.",
      isHook: true,
      tag: "Semester 5-Month Bundle",
    };
  }

  applyFines() {
    return {
      step: 3,
      name: "applyFines() [OVERRIDDEN]",
      desc: "Semester rules: Flat Rs. 3,000 re-registration penalty on late renewals past grace week.",
      isHook: true,
      tag: "Flat Registration Penalty",
    };
  }

  notifyResidents() {
    return {
      step: 5,
      name: "notifyResidents() [OVERRIDDEN]",
      desc: "Dispatched automated SMS challan code + parent guarantor official notification letter.",
      isHook: true,
      tag: "Parent SMS & Challan",
    };
  }
}

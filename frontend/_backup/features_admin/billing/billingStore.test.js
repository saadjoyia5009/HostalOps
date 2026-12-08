import { billingStore, BillMemento, BillOriginator } from "./billingStore.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

console.log("Running Billing Memento & Strategy Tests...");

// 1. Initial State
const bills = billingStore.getBills();
assert(bills.length > 0, "Should have initial bills");
const stats = billingStore.getStats();
assert(stats.totalBilled > 0, "Total billed must be positive");
assert(stats.totalCollected > 0, "Total collected must be positive");

// 2. Adjust Bill & Memento Capture
const targetBill = bills[0];
const originalAmount = targetBill.amount;
const adjusted = billingStore.adjustBill(targetBill.id, {
  itemName: "Inspection Fine",
  amount: 1500,
  reason: "Broken study lamp",
  by: "Finance Admin",
});

assert(adjusted.amount === originalAmount + 1500, "Bill amount should increase by 1500");
assert(adjusted.revisions.length >= 2, "Revisions list should contain new Memento record");
assert(adjusted.revisions[0].reason === "Broken study lamp", "Revision reason should match");

// 3. Rollback via Memento
const originalRev = adjusted.revisions.find((r) => r.id === "rev-orig");
assert(originalRev, "Must find initial revision");

const rolledBack = billingStore.rollbackBill(targetBill.id, "rev-orig");
assert(rolledBack.amount === originalRev.amount, "Bill amount should revert to original amount");
assert(rolledBack.amount === originalAmount, "Should match original amount exactly");

// 4. Batch Bill Generation (Strategy & Template Method)
const beforeCount = billingStore.getBills().length;
const generated = billingStore.generateBatchBills({
  month: "December",
  cycleType: "Monthly",
  strategy: "Per-Meal",
  addOns: { laundry: true, acSurcharge: false, lateFee: false },
});

assert(generated.length === 20, "Should generate 20 bills for students");
assert(billingStore.getBills().length === beforeCount + 20, "Store should contain new bills");

console.log("All Billing Memento, Strategy & Decorator tests passed successfully!");

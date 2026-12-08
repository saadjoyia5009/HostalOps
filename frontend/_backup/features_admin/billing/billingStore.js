// Centralized Reactive Billing Store (Proxy to Services Layer)
import { billingService, calculateBillingStats } from "../../../services/billingService";
import { useBills } from "../../../store";

export { calculateBillingStats };

export class BillMemento {
  constructor(state) {
    this.state = JSON.parse(JSON.stringify(state));
    this.timestamp = new Date().toLocaleString();
  }

  getState() {
    return this.state;
  }
}

export class BillOriginator {
  constructor(bill) {
    this.bill = JSON.parse(JSON.stringify(bill));
  }

  saveToMemento(reason, by = "Admin") {
    return new BillMemento({
      bill: JSON.parse(JSON.stringify(this.bill)),
      reason,
      by,
      timestamp: new Date().toLocaleString(),
    });
  }

  restoreFromMemento(memento) {
    if (!memento) return;
    const state = memento.getState();
    this.bill = JSON.parse(JSON.stringify(state.bill));
  }
}

export const billingStore = {
  getBills() {
    return billingService.getBills();
  },
  getBillById(id) {
    return billingService.getBillById(id);
  },
  getStats() {
    return billingService.getStats();
  },
  adjustBill(id, payload) {
    return billingService.adjustBill(id, payload);
  },
  rollbackBill(id, revisionId) {
    return billingService.rollbackBill(id, revisionId);
  },
  generateBatchBills(payload) {
    return billingService.generateBatchBills(payload);
  },
  subscribe(listener) {
    return billingService.subscribe ? billingService.subscribe(listener) : () => {};
  },
};

export function useBillingStore() {
  const { bills, stats, actions } = useBills();
  return {
    bills,
    stats,
    getBillById: actions.getBillById,
    adjustBill: actions.adjustBill,
    rollbackBill: actions.rollbackBill,
    generateBatchBills: actions.generateBatchBills,
  };
}

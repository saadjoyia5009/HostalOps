// PATTERN: Memento | CATEGORY: Behavioral | ROLE: Invoice Revision Snapshots & Rollback

export class BillMemento {
  constructor(state, label = "Revision") {
    this.state = JSON.parse(JSON.stringify(state));
    this.label = label;
    this.timestamp = new Date().toLocaleTimeString();
  }

  getState() {
    return JSON.parse(JSON.stringify(this.state));
  }
}

export class BillOriginator {
  constructor(initialData = null) {
    this.state = initialData || {
      invoiceNo: "INV-2026-0042",
      student: "Ayesha Khan",
      roomNo: "A-204",
      amount: 18500,
      discount: 0,
      fine: 0,
      status: "Unpaid",
      notes: "Regular monthly room rent and dining plan dues",
    };
  }

  update(fields) {
    this.state = { ...this.state, ...fields };
  }

  save(label) {
    return new BillMemento(this.state, label);
  }

  restore(memento) {
    this.state = memento.getState();
    return this.state;
  }

  getState() {
    return { ...this.state };
  }
}

export class BillCaretaker {
  constructor() {
    this.history = [];
  }

  push(memento) {
    this.history.push(memento);
  }

  get(index) {
    return this.history[index];
  }

  getAll() {
    return [...this.history];
  }

  count() {
    return this.history.length;
  }
}

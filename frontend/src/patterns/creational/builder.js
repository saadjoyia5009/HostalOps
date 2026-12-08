// PATTERN: Builder | CATEGORY: Creational | ROLE: Multi-Step Invoice Assembly

export class BillBuilder {
  constructor(student = "Ayesha Khan", rollNo = "FA2200") {
    this.reset(student, rollNo);
  }

  reset(student = "Ayesha Khan", rollNo = "FA2200") {
    this.bill = {
      invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
      student,
      rollNo,
      items: [],
      discount: 0,
      total: 0,
    };
    return this;
  }

  addRent(amount = 12000, roomNo = "A-204") {
    this.bill.items.push({ name: `Room Rent (${roomNo})`, amount: Number(amount), type: "Rent" });
    return this;
  }

  addMess(amount = 5200) {
    this.bill.items.push({
      name: "Dining & Mess Standard Plan",
      amount: Number(amount),
      type: "Mess",
    });
    return this;
  }

  addFine(amount = 1000, reason = "Late Fee / Library Dues") {
    this.bill.items.push({ name: `Penalty: ${reason}`, amount: Number(amount), type: "Fine" });
    return this;
  }

  applyDiscount(amount = 1500) {
    this.bill.discount = Number(amount);
    return this;
  }

  build() {
    const subtotal = this.bill.items.reduce((acc, curr) => acc + curr.amount, 0);
    this.bill.subtotal = subtotal;
    this.bill.total = Math.max(0, subtotal - this.bill.discount);
    return { ...this.bill };
  }
}

export class BillDirector {
  constructor(builder) {
    this.builder = builder;
  }

  buildSemesterFullPackage(student, rollNo) {
    return this.builder
      .reset(student, rollNo)
      .addRent(18000, "Single A-101")
      .addMess(5200)
      .applyDiscount(2000)
      .build();
  }

  buildBasicStay(student, rollNo) {
    return this.builder.reset(student, rollNo).addRent(9000, "Triple C-302").build();
  }

  buildWithLateFine(student, rollNo) {
    return this.builder
      .reset(student, rollNo)
      .addRent(12000, "Double B-205")
      .addMess(5200)
      .addFine(1500, "Past Due Grace Days")
      .build();
  }
}

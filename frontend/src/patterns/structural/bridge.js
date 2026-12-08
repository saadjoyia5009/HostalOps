// PATTERN: Bridge | CATEGORY: Structural | ROLE: Decoupling Abstraction from Renderer

// Implementor Hierarchy (Renderers)
export class Renderer {
  renderDocument(title, data) {
    throw new Error("renderDocument() required");
  }
}

export class HtmlRenderer extends Renderer {
  renderDocument(title, data) {
    return {
      format: "HTML Document",
      badge: "Web Document",
      rendered: `<article class="receipt-card"><h2>${title}</h2><p>Student: ${data.student}</p><p>Amount: Rs. ${data.amount}</p></article>`,
      meta: { engine: "Virtual DOM / Tailwind", color: "indigo" },
    };
  }
}

export class PdfRenderer extends Renderer {
  renderDocument(title, data) {
    return {
      format: "Vector PDF",
      badge: "Print Ready PDF",
      rendered: `%PDF-1.4\n1 0 obj << /Title (${title}) /Author (HostelOps) >>\nstream\nBT /F1 12 Tf 72 712 Td (${data.student} - PKR ${data.amount}) Tj ET\nendstream`,
      meta: { engine: "PostScript PDF Generator", color: "rose" },
    };
  }
}

// Abstraction Hierarchy (Receipts)
export class ReceiptAbstraction {
  constructor(renderer, student, amount) {
    this.renderer = renderer;
    this.student = student;
    this.amount = amount;
  }

  generate() {
    throw new Error("generate() required");
  }
}

export class PaymentReceipt extends ReceiptAbstraction {
  generate() {
    return this.renderer.renderDocument("Official Monthly Fee Payment Voucher", {
      student: this.student,
      amount: this.amount,
      cycle: "Regular Semester Dues",
      taxExempt: true,
    });
  }
}

export class DepositReceipt extends ReceiptAbstraction {
  generate() {
    return this.renderer.renderDocument("Hostel Cautionary Security Deposit Slip", {
      student: this.student,
      amount: this.amount,
      refundable: "Guaranteed upon hostel clearance",
      lockPeriod: "10 Months",
    });
  }
}

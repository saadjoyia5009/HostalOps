// PATTERN: Proxy | CATEGORY: Structural | ROLE: Access Control Surrogate

export class RealBillDocument {
  constructor(invoiceNo, studentId, studentName, amount, items) {
    this.invoiceNo = invoiceNo;
    this.studentId = studentId;
    this.studentName = studentName;
    this.amount = amount;
    this.items = items;
  }

  fetchSensitiveFinancialLedger() {
    return {
      invoiceNo: this.invoiceNo,
      studentName: this.studentName,
      amount: this.amount,
      paymentMethod: "Bank Account Transfer (1Link)",
      bankAccountMasked: "PK74BAHL000123456789",
      items: this.items,
    };
  }
}

export class BillAccessProxy {
  constructor(realBill) {
    this.realBill = realBill;
  }

  requestAccess(currentUser) {
    const timestamp = new Date().toLocaleTimeString();

    // Verification check: Admins can view all bills; Students can only view their own bill
    if (currentUser.role === "admin") {
      const data = this.realBill.fetchSensitiveFinancialLedger();
      return {
        granted: true,
        reason: "Access Granted: Administrator credentials authorized.",
        timestamp,
        data,
      };
    }

    if (currentUser.role === "student" && currentUser.id === this.realBill.studentId) {
      const data = this.realBill.fetchSensitiveFinancialLedger();
      return {
        granted: true,
        reason: `Access Granted: Verified owner (${currentUser.name} owns ${this.realBill.invoiceNo}).`,
        timestamp,
        data,
      };
    }

    return {
      granted: false,
      reason: `Access Denied: ${currentUser.name} (${currentUser.role}) is NOT permitted to view ${this.realBill.studentName}'s financial records.`,
      timestamp,
      data: null,
    };
  }
}

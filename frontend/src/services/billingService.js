// Services layer: billingService
import apiClient from "../lib/apiClient";
import { storageEmitter } from "./storage";

const unwrap = (response) => response.data?.data ?? response.data;

const computeRevisionAmount = (rev) =>
  (rev?.snapshotItems || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

export const toBill = (b) => {
  if (!b) return null;
  const id = b._id || b.id;
  const totalAmount = Number(b.totalAmount ?? b.amount ?? b.total) || 0;
  return {
    id,
    _id: id,
    invoiceNo: b.invoiceNo || `INV-${String(id).slice(-6).toUpperCase()}`,
    studentId: b.studentId?._id || b.studentId,
    student: b.studentId?.name || b.studentName || b.student || "Unknown Student",
    studentName: b.studentId?.name || b.studentName || b.student || "Unknown Student",
    rollNo: b.rollNo || b.studentId?.rollNo || "—",
    roomNo: b.roomNo || b.studentId?.roomId?.roomNo || "—",
    month: b.month || "—",
    items: (b.items || []).map((item) => ({
      name: item.name,
      amount: Number(item.amount) || 0,
      category: item.category || "Rent",
    })),
    totalAmount,
    total: totalAmount,
    amount: totalAmount,
    dueDate: b.dueDate ? new Date(b.dueDate).toISOString().slice(0, 10) : "—",
    status: b.status || "Pending",
    archived: Boolean(b.archived),
    revisions: (b.revisions || []).map((r, idx) => ({
      id: r.revisionId || r.id || `rev-${idx}`,
      revisionId: r.revisionId || r.id,
      type: r.type || "Revision",
      reason: r.reason || "",
      by: r.adjustedBy || r.by || "Admin",
      adjustedBy: r.adjustedBy || r.by || "Admin",
      timestamp: r.timestamp ? new Date(r.timestamp).toLocaleString() : "—",
      amount: r.amount !== undefined ? Number(r.amount) : computeRevisionAmount(r),
      snapshotItems: r.snapshotItems || [],
    })),
    createdAt: b.createdAt,
  };
};

export function calculateBillingStats(billsList = []) {
  const activeBills = billsList.filter(
    (b) => !b.archived && b.status !== "Archived" && b.status !== "Cancelled",
  );
  let totalBilled = 0;
  let totalCollected = 0;
  let totalOutstanding = 0;
  let totalOverdue = 0;
  let paidCount = 0;
  let unpaidCount = 0;
  let overdueCount = 0;

  for (const b of activeBills) {
    const amt = Number(b.totalAmount ?? b.amount ?? b.total) || 0;
    totalBilled += amt;

    if (b.status === "Paid") {
      totalCollected += amt;
      paidCount += 1;
    } else if (b.status === "Overdue") {
      totalOverdue += amt;
      overdueCount += 1;
    } else {
      // Pending / Unpaid / Due — mutually exclusive from Paid and Overdue
      totalOutstanding += amt;
      unpaidCount += 1;
    }
  }

  const totalInvoices = activeBills.length;
  const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

  return {
    totalBilled,
    totalInvoices,
    // Primary names used by BillingDashboard.jsx
    totalCollected,
    totalOutstanding,
    totalOverdue,
    paidCount,
    unpaidCount,
    overdueCount,
    defaulterCount: overdueCount,
    // Aliases preserved for AdminDashboard.jsx
    collected: totalCollected,
    pending: totalOutstanding,
    overdue: totalOverdue,
    collectionRate,
  };
}

export function calculateBillingSummary(billsList = []) {
  const stats = calculateBillingStats(billsList);
  return {
    due: stats.totalOutstanding,
    paid: stats.totalCollected,
    overdue: stats.totalOverdue,
  };
}

let inFlightBillsRequest = null;

export const billingService = {
  async getBills() {
    if (inFlightBillsRequest) return inFlightBillsRequest;
    inFlightBillsRequest = apiClient
      .get("/billing")
      .then((res) => (unwrap(res) || []).map(toBill))
      .finally(() => {
        inFlightBillsRequest = null;
      });
    return inFlightBillsRequest;
  },

  async getBillById(id) {
    const res = await apiClient.get(`/billing/${id}`);
    return toBill(unwrap(res));
  },

  async getEligibleStudents(category, month) {
    const res = await apiClient.get("/billing/eligible-students", { params: { category, month } });
    return unwrap(res) || [];
  },

  async getBillItems() {
    // Backend stores line items directly on each Bill document; there is no separate /billing/items endpoint
    return [];
  },

  async getStats() {
    const bills = await this.getBills();
    return calculateBillingStats(bills);
  },

  async getSummary() {
    const bills = await this.getBills();
    return calculateBillingSummary(bills);
  },

  async adjustBill(id, { itemName, amount, reason, type, currentItems }) {
    let baseItems = currentItems;
    if (!Array.isArray(baseItems)) {
      const existing = await this.getBillById(id);
      if (!existing) throw new Error(`Bill '${id}' not found.`);
      baseItems = existing.items || [];
    }

    const numAmount = Number(amount) || 0;
    const category = numAmount < 0 ? "Discount" : "Fine";
    const updatedItems = [
      ...baseItems.map((it) => ({
        name: it.name,
        amount: Number(it.amount) || 0,
        category: it.category || "Rent",
      })),
      {
        name: reason ? `${itemName} (${reason})` : itemName,
        amount: numAmount,
        category,
      },
    ];

    const res = await apiClient.patch(`/billing/${id}`, {
      items: updatedItems,
      reason: reason || `${category} applied`,
      type: type || category,
    });
    const updated = toBill(unwrap(res));
    storageEmitter.emit();
    return updated;
  },

  async updateBillStatus(id, status) {
    const res = await apiClient.patch(`/billing/${id}`, { status });
    const updated = toBill(unwrap(res));
    storageEmitter.emit();
    return updated;
  },

  async rollbackBill(id, revisionId) {
    const res = await apiClient.post(`/billing/${id}/rollback`, { revisionId });
    const updated = toBill(unwrap(res));
    storageEmitter.emit();
    return updated;
  },

  async generateBatchBills({ month, dueDate, billingCategory, studentIds }) {
    const res = await apiClient.post("/billing/generate", {
      month,
      ...(dueDate ? { dueDate } : {}),
      billingCategory,
      studentIds,
    });
    const created = (unwrap(res) || []).map(toBill);
    storageEmitter.emit();
    return created;
  },
};

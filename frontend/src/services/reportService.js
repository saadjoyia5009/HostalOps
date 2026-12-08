// Services layer: reportService (Visitor Pattern Implementation)
import { loadStore } from "./storage";

/**
 * Visitor Pattern: Base Visitor Interface
 */
export class ReportVisitor {
  visitRoom(room) {}
  visitBill(bill) {}
  visitStudent(student) {}
  getResult() {}
}

/**
 * OccupancyReportVisitor
 * Traverses room elements to aggregate floor occupancy, bed capacity, and room statuses
 */
export class OccupancyReportVisitor extends ReportVisitor {
  constructor() {
    super();
    this.totalRooms = 0;
    this.totalBeds = 0;
    this.occupiedBeds = 0;
    this.vacantBeds = 0;
    this.bookedBeds = 0;
    this.maintenanceBeds = 0;
    this.floorData = {};
    this.rows = [];
  }

  visitRoom(room) {
    this.totalRooms++;
    const beds = Number(room.beds) || 1;
    this.totalBeds += beds;

    const floor = room.floor || "Ground";
    if (!this.floorData[floor]) {
      this.floorData[floor] = { floor, total: 0, occupied: 0, vacant: 0, beds: 0 };
    }
    this.floorData[floor].total++;
    this.floorData[floor].beds += beds;

    if (room.status === "Occupied") {
      this.occupiedBeds += beds;
      this.floorData[floor].occupied += beds;
    } else if (room.status === "Booked") {
      this.bookedBeds += beds;
      this.floorData[floor].occupied += beds;
    } else if (room.status === "Maintenance") {
      this.maintenanceBeds += beds;
    } else {
      this.vacantBeds += beds;
      this.floorData[floor].vacant += beds;
    }

    this.rows.push({
      roomNo: room.no,
      floor: room.floor,
      type: room.type,
      beds,
      status: room.status,
      rent: room.rent,
    });
  }

  getResult() {
    const activeOccupancy = this.occupiedBeds + this.bookedBeds;
    const occupancyRate =
      this.totalBeds > 0 ? Math.round((activeOccupancy / this.totalBeds) * 100) : 0;
    const chartData = Object.values(this.floorData).map((f) => ({
      floor: `${f.floor} Floor`,
      occupied: f.occupied,
      vacant: f.vacant,
      totalBeds: f.beds,
    }));

    return {
      totalRooms: this.totalRooms,
      totalBeds: this.totalBeds,
      occupiedBeds: activeOccupancy,
      vacantBeds: this.vacantBeds,
      maintenanceBeds: this.maintenanceBeds,
      occupancyRate,
      chartData,
      rows: this.rows,
    };
  }
}

/**
 * DefaulterReportVisitor
 * Traverses bills to identify overdue receivables, defaulters, and penalty risk
 */
export class DefaulterReportVisitor extends ReportVisitor {
  constructor() {
    super();
    this.defaultersMap = new Map();
    this.totalOverdueAmount = 0;
    this.count = 0;
    this.rows = [];
  }

  visitBill(bill) {
    if (bill.status === "Overdue") {
      const amt = Number(bill.amount || bill.total) || 0;
      this.totalOverdueAmount += amt;
      this.count++;

      const studentKey = bill.student || "Resident";
      const existing = this.defaultersMap.get(studentKey) || {
        student: studentKey,
        rollNo: bill.rollNo || "FA2200",
        roomNo: bill.roomNo || "A-204",
        amount: 0,
        invoices: 0,
        month: bill.month,
      };

      existing.amount += amt;
      existing.invoices += 1;
      this.defaultersMap.set(studentKey, existing);

      this.rows.push({
        invoiceNo: bill.invoiceNo || bill.id,
        student: bill.student,
        rollNo: bill.rollNo || "FA2200",
        roomNo: bill.roomNo || "A-204",
        month: bill.month,
        amount: amt,
        dueDate: bill.dueDate || "Overdue",
        penalty: Math.round(amt * 0.05),
      });
    }
  }

  getResult() {
    const studentList = Array.from(this.defaultersMap.values());
    const chartData = studentList.slice(0, 8).map((s) => ({
      student: s.student.split(" ")[0],
      amount: s.amount,
    }));

    return {
      totalOverdueAmount: this.totalOverdueAmount,
      count: this.count,
      studentCount: studentList.length,
      chartData,
      rows: this.rows,
    };
  }
}

/**
 * RevenueVisitor
 * Traverses bills to compute billing collection performance, monthly trends, and categories
 */
export class RevenueVisitor extends ReportVisitor {
  constructor() {
    super();
    this.collected = 0;
    this.pending = 0;
    this.overdue = 0;
    this.monthlyMap = {};
    this.rows = [];
  }

  visitBill(bill) {
    const amt = Number(bill.amount || bill.total) || 0;
    const month = bill.month || "Current";

    if (!this.monthlyMap[month]) {
      this.monthlyMap[month] = { month, billed: 0, collected: 0, pending: 0 };
    }
    this.monthlyMap[month].billed += amt;

    if (bill.status === "Paid") {
      this.collected += amt;
      this.monthlyMap[month].collected += amt;
    } else if (bill.status === "Overdue") {
      this.overdue += amt;
      this.monthlyMap[month].pending += amt;
    } else {
      this.pending += amt;
      this.monthlyMap[month].pending += amt;
    }

    this.rows.push({
      id: bill.invoiceNo || bill.id,
      student: bill.student,
      month: bill.month,
      amount: amt,
      status: bill.status,
      type: (bill.items && bill.items[0]?.category) || "Rent",
    });
  }

  getResult() {
    const totalBilled = this.collected + this.pending + this.overdue;
    const collectionRate = totalBilled > 0 ? Math.round((this.collected / totalBilled) * 100) : 0;
    const chartData = Object.values(this.monthlyMap);

    return {
      totalBilled,
      collected: this.collected,
      pending: this.pending,
      overdue: this.overdue,
      collectionRate,
      chartData,
      rows: this.rows,
    };
  }
}

export const reportService = {
  async getReports() {
    const store = loadStore();
    const rooms = store.rooms || [];
    const bills = store.bills || [];

    // Execute Visitor pattern passes
    const occVisitor = new OccupancyReportVisitor();
    rooms.forEach((r) => occVisitor.visitRoom(r));

    const defVisitor = new DefaulterReportVisitor();
    bills.forEach((b) => defVisitor.visitBill(b));

    const revVisitor = new RevenueVisitor();
    bills.forEach((b) => revVisitor.visitBill(b));

    return {
      occupancy: occVisitor.getResult(),
      defaulters: defVisitor.getResult(),
      revenue: revVisitor.getResult(),
      roomsCount: rooms.length,
      billsCount: bills.length,
    };
  },
};

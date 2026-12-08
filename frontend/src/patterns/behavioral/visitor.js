// PATTERN: Visitor | CATEGORY: Behavioral | ROLE: Analytical Operation Visitor Over Uniform Composite Structure

export class Visitor {
  visitHostel(hostel) {}
  visitFloor(floor) {}
  visitRoom(room) {}
  visitBed(bed) {}
  getResult() {
    throw new Error("getResult() required");
  }
}

export class OccupancyReportVisitor extends Visitor {
  constructor() {
    super();
    this.name = "OccupancyReportVisitor";
    this.totalBeds = 0;
    this.vacantBeds = 0;
    this.occupiedBeds = 0;
    this.floorBreakdown = [];
  }

  visitFloor(floor) {
    const vacantOnFloor = floor.children.reduce((acc, room) => {
      return acc + room.children.filter((b) => b.isVacant).length;
    }, 0);
    const totalOnFloor = floor.children.reduce((acc, room) => acc + room.children.length, 0);

    this.floorBreakdown.push({
      floor: floor.name,
      vacant: vacantOnFloor,
      occupied: totalOnFloor - vacantOnFloor,
      total: totalOnFloor,
    });
  }

  visitBed(bed) {
    this.totalBeds++;
    if (bed.isVacant) this.vacantBeds++;
    else this.occupiedBeds++;
  }

  getResult() {
    const rate = this.totalBeds > 0 ? Math.round((this.occupiedBeds / this.totalBeds) * 100) : 0;
    return {
      title: "Hostel Occupancy & Bed Utilization Report",
      visitorName: this.name,
      metrics: [
        { label: "Total Beds", value: this.totalBeds },
        { label: "Occupied Beds", value: this.occupiedBeds },
        { label: "Vacant Capacity", value: this.vacantBeds },
        { label: "Occupancy Rate", value: `${rate}%` },
      ],
      breakdown: this.floorBreakdown,
    };
  }
}

export class RevenueVisitor extends Visitor {
  constructor() {
    super();
    this.name = "RevenueVisitor";
    this.potentialRevenue = 0;
    this.realizedRevenue = 0;
  }

  visitBed(bed) {
    const rent = bed.rent || 6000;
    this.potentialRevenue += rent;
    if (!bed.isVacant) {
      this.realizedRevenue += rent;
    }
  }

  getResult() {
    const unrealized = this.potentialRevenue - this.realizedRevenue;
    const collectionEfficiency =
      this.potentialRevenue > 0
        ? Math.round((this.realizedRevenue / this.potentialRevenue) * 100)
        : 0;

    return {
      title: "Realized Revenue & Idle Rent Ledger",
      visitorName: this.name,
      metrics: [
        { label: "Potential Gross Rent", value: `Rs. ${this.potentialRevenue.toLocaleString()}` },
        { label: "Realized Billed Rent", value: `Rs. ${this.realizedRevenue.toLocaleString()}` },
        { label: "Unrealized Idle Loss", value: `Rs. ${unrealized.toLocaleString()}` },
        { label: "Yield Efficiency", value: `${collectionEfficiency}%` },
      ],
      note: "Calculated dynamically without modifying BedComponent class implementation.",
    };
  }
}

export class DefaulterReportVisitor extends Visitor {
  constructor() {
    super();
    this.name = "DefaulterReportVisitor";
    this.atRiskBeds = 0;
    this.estimatedPenalty = 0;
  }

  visitBed(bed) {
    // Arbitrary audit heuristic: occupied beds over Rs. 10k considered high-value defaulter risk if overdue
    if (!bed.isVacant && bed.rent >= 10000) {
      this.atRiskBeds++;
      this.estimatedPenalty += Math.round(bed.rent * 0.05);
    }
  }

  getResult() {
    return {
      title: "Overdue & Penalty Risk Audit",
      visitorName: this.name,
      metrics: [
        { label: "High-Tier Units", value: this.atRiskBeds },
        { label: "Estimated 5% Surcharge", value: `Rs. ${this.estimatedPenalty.toLocaleString()}` },
        { label: "Risk Tier", value: "Moderate Priority" },
      ],
      note: "Demonstrates Visitor Open/Closed capability: new risk models attached without changing the hostel hierarchy.",
    };
  }
}

// Host traverse function that dispatches visitors through the tree
export function traverseHostelTree(node, visitor) {
  if (!node) return;

  if (node.name && node.name.includes("Floor")) {
    visitor.visitFloor(node);
  }

  if (node.isVacant !== undefined) {
    visitor.visitBed(node);
  } else if (node.children) {
    node.children.forEach((child) => traverseHostelTree(child, visitor));
  }
}

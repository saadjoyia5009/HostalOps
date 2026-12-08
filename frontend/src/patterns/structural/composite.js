// PATTERN: Composite | CATEGORY: Structural | ROLE: Hierarchical Tree Aggregation

export class HostelNode {
  constructor(name) {
    this.name = name;
  }
  getVacantCount() {
    throw new Error("getVacantCount() required");
  }
  getRevenue() {
    throw new Error("getRevenue() required");
  }
}

export class BedComponent extends HostelNode {
  constructor(id, bedNo, rent = 6000, isVacant = true) {
    super(`Bed ${bedNo}`);
    this.id = id;
    this.bedNo = bedNo;
    this.rent = rent;
    this.isVacant = isVacant;
  }

  toggleStatus() {
    this.isVacant = !this.isVacant;
    return this.isVacant;
  }

  getVacantCount() {
    return this.isVacant ? 1 : 0;
  }

  getRevenue() {
    return this.isVacant ? 0 : this.rent;
  }
}

export class CompositeNode extends HostelNode {
  constructor(name) {
    super(name);
    this.children = [];
  }

  add(child) {
    this.children.push(child);
    return this;
  }

  getVacantCount() {
    return this.children.reduce((sum, c) => sum + c.getVacantCount(), 0);
  }

  getRevenue() {
    return this.children.reduce((sum, c) => sum + c.getRevenue(), 0);
  }
}

// Convenience Tree Builder for Demo
export function buildHostelTree() {
  const hostel = new CompositeNode("Iqbal Boys Residence");

  const floor1 = new CompositeNode("Floor 1");
  const room101 = new CompositeNode("Room 101");
  const b1 = new BedComponent("b-1", 1, 18000, false); // Occupied single
  room101.add(b1);

  const room102 = new CompositeNode("Room 102");
  const b2 = new BedComponent("b-2", 1, 12000, true);
  const b3 = new BedComponent("b-3", 2, 12000, false);
  room102.add(b2).add(b3);

  floor1.add(room101).add(room102);

  const floor2 = new CompositeNode("Floor 2");
  const room201 = new CompositeNode("Room 201");
  const b4 = new BedComponent("b-4", 1, 9000, true);
  const b5 = new BedComponent("b-5", 2, 9000, true);
  const b6 = new BedComponent("b-6", 3, 9000, false);
  room201.add(b4).add(b5).add(b6);

  floor2.add(room201);
  hostel.add(floor1).add(floor2);

  return { hostel, floor1, floor2, beds: [b1, b2, b3, b4, b5, b6] };
}

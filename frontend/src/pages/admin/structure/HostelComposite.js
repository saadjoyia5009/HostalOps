// ============================================================================
// PATTERN: Composite | Category: Structural
// Hostel structural hierarchy: Hostel -> Wing -> Floor -> Room -> Bed
// ============================================================================

/**
 * Base Component
 * // PATTERN: Composite | Category: Structural | Role: Component
 */
export class HostelNode {
  constructor(name, type) {
    if (this.constructor === HostelNode) {
      throw new Error("Abstract class HostelNode cannot be instantiated directly.");
    }
    this.name = name;
    this.type = type;
  }

  getVacantCount() {
    throw new Error("getVacantCount() must be implemented.");
  }

  getOccupiedCount() {
    throw new Error("getOccupiedCount() must be implemented.");
  }

  getTotalBeds() {
    throw new Error("getTotalBeds() must be implemented.");
  }

  calculateRevenue() {
    throw new Error("calculateRevenue() must be implemented.");
  }
}

/**
 * Composite Node (Hostel, Wing, Floor)
 * // PATTERN: Composite | Category: Structural | Role: Composite
 */
export class HostelCompositeNode extends HostelNode {
  constructor(name, type, metadata = {}) {
    super(name, type);
    this.children = [];
    this.metadata = metadata;
  }

  add(child) {
    this.children.push(child);
  }

  remove(child) {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
    }
  }

  getChildren() {
    return this.children;
  }

  getVacantCount() {
    return this.children.reduce((acc, child) => acc + child.getVacantCount(), 0);
  }

  getOccupiedCount() {
    return this.children.reduce((acc, child) => acc + child.getOccupiedCount(), 0);
  }

  getTotalBeds() {
    return this.children.reduce((acc, child) => acc + child.getTotalBeds(), 0);
  }

  calculateRevenue() {
    return this.children.reduce((acc, child) => acc + child.calculateRevenue(), 0);
  }
}

/**
 * Leaf Node (Room containing individual beds)
 * // PATTERN: Composite | Category: Structural | Role: Leaf
 */
export class RoomLeafNode extends HostelNode {
  constructor(room) {
    super(room.no, "Room");
    this.room = room;
  }

  getVacantCount() {
    return this.room.status === "Vacant" ? this.room.beds || 1 : 0;
  }

  getOccupiedCount() {
    return this.room.status === "Occupied" ? this.room.beds || 1 : 0;
  }

  getTotalBeds() {
    return this.room.beds || 1;
  }

  calculateRevenue() {
    // Occupied or Booked rooms generate monthly rent revenue
    if (this.room.status === "Occupied" || this.room.status === "Booked") {
      return Number(this.room.rent || 0);
    }
    return 0;
  }
}

/**
 * Helper to build the complete composite tree from reactive roomStore
 * Hostel (Root) -> Disbuddies Hostel -> Floors -> Rooms
 */
export function buildHostelTree(rooms = [], floors = [], floorConfigurations = []) {
  const root = new HostelCompositeNode("Hostel OPS Campus Residence", "Hostel", {
    description: "Main residential block housing undergraduate and graduate students.",
  });

  const disbuddiesHostel = new HostelCompositeNode("Disbuddies Hostel", "Wing", {
    code: "Disbuddies Hostel",
  });

  root.add(disbuddiesHostel);

  // Map floor name to its config (which contains the wing field)
  const configMap = new Map();
  if (Array.isArray(floorConfigurations)) {
    floorConfigurations.forEach((cfg) => {
      if (cfg && cfg.name) {
        configMap.set(cfg.name, cfg);
      }
    });
  }

  floors.forEach((floorItem) => {
    const floorName = typeof floorItem === "string" ? floorItem : floorItem?.name;
    if (!floorName) return;

    const floorNode = new HostelCompositeNode(`${floorName}`, "Floor", {
      floorName,
      wing: "Disbuddies Hostel",
    });

    const floorRooms = rooms.filter((r) => r.floor === floorName);
    floorRooms.forEach((room) => {
      floorNode.add(new RoomLeafNode(room));
    });

    disbuddiesHostel.add(floorNode);
  });

  return root;
}

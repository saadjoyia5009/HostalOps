// PATTERN: Abstract Factory | CATEGORY: Creational | ROLE: Creational Factory Families

export class RoomAbstractFactory {
  createRoom() {
    throw new Error("createRoom() required");
  }
  createBeds() {
    throw new Error("createBeds() required");
  }
  createRentPlan() {
    throw new Error("createRentPlan() required");
  }
}

export class SingleRoomFactory extends RoomAbstractFactory {
  createRoom() {
    return { type: "Single Deluxe", size: "140 sq ft", privateBath: true };
  }
  createBeds() {
    return [{ id: "bed-1", type: "Standard Single", mattress: "Orthopedic Spring" }];
  }
  createRentPlan() {
    return {
      baseRent: 18000,
      billingCycle: "Monthly",
      deposit: 25000,
      amenities: ["Private AC", "High-speed Wi-Fi"],
    };
  }
}

export class DoubleRoomFactory extends RoomAbstractFactory {
  createRoom() {
    return { type: "Double Sharing", size: "220 sq ft", privateBath: true };
  }
  createBeds() {
    return [
      { id: "bed-1", type: "Twin Lower", mattress: "High-density Foam" },
      { id: "bed-2", type: "Twin Upper", mattress: "High-density Foam" },
    ];
  }
  createRentPlan() {
    return {
      baseRent: 12000,
      billingCycle: "Monthly",
      deposit: 15000,
      amenities: ["Shared Balcony", "Double Wardrobe"],
    };
  }
}

export class TripleRoomFactory extends RoomAbstractFactory {
  createRoom() {
    return { type: "Triple Economy", size: "300 sq ft", privateBath: false };
  }
  createBeds() {
    return [
      { id: "bed-1", type: "Corner Bed", mattress: "Medium Foam" },
      { id: "bed-2", type: "Window Bed", mattress: "Medium Foam" },
      { id: "bed-3", type: "Standard Bed", mattress: "Medium Foam" },
    ];
  }
  createRentPlan() {
    return {
      baseRent: 9000,
      billingCycle: "Monthly",
      deposit: 10000,
      amenities: ["Common Wing Lounge", "Study Desks"],
    };
  }
}

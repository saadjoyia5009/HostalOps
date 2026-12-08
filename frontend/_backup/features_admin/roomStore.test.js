import { roomStore, calculateStats } from "./roomStore.js";
import { IllegalTransitionError } from "./roomState/RoomState.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

console.log("Running Room Store & CRUD Tests...");

// 1. Initial State
const initialRooms = roomStore.getRooms();
const initialFloors = roomStore.getFloors();
assert(initialRooms.length > 0, "Should have initial rooms");
assert(initialFloors.length > 0, "Should have initial floors");

const stats = roomStore.getStats();
assert(stats.total === initialRooms.length, "Total rooms count must match");
assert(
  stats.vacant + stats.booked + stats.occupied + stats.maintenance === stats.total,
  "Sum of statuses must equal total",
);

// 2. Add Room
const newRoomData = {
  no: "999-TEST",
  floor: initialFloors[0],
  type: "Single",
  rent: 15000,
  beds: 1,
  status: "Vacant",
};
const added = roomStore.addRoom(newRoomData);
assert(added.no === "999-TEST", "Added room number must match");
assert(
  roomStore.getRooms().some((r) => r.no === "999-TEST"),
  "Added room must exist in store",
);

// Duplicate room number rejection
let caught = false;
try {
  roomStore.addRoom(newRoomData);
} catch (e) {
  caught = true;
  assert(e.message.includes("already exists"), "Should reject duplicate room number");
}
assert(caught, "Duplicate room number must throw error");

// 3. Edit Room
const updated = roomStore.updateRoom(added.id, {
  rent: 16500,
  description: "Updated VIP room",
});
assert(updated.rent === 16500, "Rent should be updated");
assert(updated.description === "Updated VIP room", "Description should be updated");

// 4. State Transition via Store
const transitionResult = roomStore.transitionRoomState(added.id, "book");
assert(transitionResult.success === true, "Should succeed booking vacant room");
assert(transitionResult.newStatus === "Booked", "Status should transition to Booked");

// Attempt illegal transition from Booked -> book
const illegalResult = roomStore.transitionRoomState(added.id, "book");
assert(illegalResult.success === false, "Illegal transition should fail gracefully");
assert(illegalResult.error.length > 0, "Should return detailed error message");

// 5. Delete Room Business Rule: Cannot delete Booked or Occupied room
caught = false;
try {
  roomStore.deleteRoom(added.id);
} catch (e) {
  caught = true;
  assert(e.message.includes("Cannot delete Room"), "Should reject deleting booked room");
}
assert(caught, "Deleting booked room must throw error");

// Transition back to Vacant, then delete
roomStore.transitionRoomState(added.id, "vacate");
const deleted = roomStore.deleteRoom(added.id);
assert(deleted.no === "999-TEST", "Should delete vacant room successfully");
assert(!roomStore.getRooms().some((r) => r.no === "999-TEST"), "Room should be gone from store");

// 6. Floor Management
roomStore.addFloor("Penthouse");
assert(roomStore.getFloors().includes("Penthouse"), "New floor should be added");

// Cannot delete non-empty floor
const occupiedFloor = initialFloors[0];
caught = false;
try {
  roomStore.deleteFloor(occupiedFloor);
} catch (e) {
  caught = true;
  assert(e.message.includes("active room"), "Should prevent deleting floor containing rooms");
}
assert(caught, "Non-empty floor deletion must throw error");

// Can delete empty floor
roomStore.deleteFloor("Penthouse");
assert(!roomStore.getFloors().includes("Penthouse"), "Empty floor should be deleted");

console.log("All Room Store CRUD and Business Rules tests passed successfully!");

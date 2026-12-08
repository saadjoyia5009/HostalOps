import {
  RoomContext,
  VacantState,
  BookedState,
  OccupiedState,
  MaintenanceState,
  IllegalTransitionError,
} from "./RoomState.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

console.log("Running Room State Pattern Verification Tests...");

// 1. Initial State from status string
const room1 = { id: "r1", no: "101", status: "Vacant" };
const ctx1 = new RoomContext(room1);
assert(ctx1.getStatus() === "Vacant", "Initial state should be Vacant");
assert(ctx1.canTransition("book"), "Vacant should allow 'book'");
assert(ctx1.canTransition("startMaintenance"), "Vacant should allow 'startMaintenance'");
assert(!ctx1.canTransition("occupy"), "Vacant should not allow 'occupy'");
assert(!ctx1.canTransition("vacate"), "Vacant should not allow 'vacate'");

// 2. Valid Transition: Vacant -> Booked
ctx1.book();
assert(ctx1.getStatus() === "Booked", "State should be Booked after book()");
assert(room1.status === "Booked", "Underlying room object status should be synced to Booked");

// 3. Valid Transition: Booked -> Occupied
ctx1.occupy();
assert(ctx1.getStatus() === "Occupied", "State should be Occupied after occupy()");
assert(room1.status === "Occupied", "Room status should be Occupied");

// 4. Invalid Transition from Occupied -> Book (Throws IllegalTransitionError)
let caught = false;
try {
  ctx1.book();
} catch (err) {
  caught = true;
  assert(err instanceof IllegalTransitionError, "Should throw IllegalTransitionError");
  assert(err.attemptedAction === "book", "Attempted action should be 'book'");
}
assert(caught, "Occupied room must reject booking");

// 5. Valid Transition: Occupied -> Maintenance
ctx1.startMaintenance();
assert(ctx1.getStatus() === "Maintenance", "State should be Maintenance after startMaintenance()");

// 6. Invalid Transition: Maintenance -> Occupy (Throws IllegalTransitionError)
caught = false;
try {
  ctx1.occupy();
} catch (err) {
  caught = true;
  assert(err instanceof IllegalTransitionError, "Should reject occupy while in maintenance");
}
assert(caught, "Maintenance must reject direct occupy");

// 7. Valid Transition: Maintenance -> Vacate (Returns to Vacant)
ctx1.vacate();
assert(ctx1.getStatus() === "Vacant", "State should be Vacant after finishing maintenance");

// 8. Booked -> Vacate (Cancel booking)
const room2 = { id: "r2", no: "102", status: "Booked" };
const ctx2 = new RoomContext(room2);
ctx2.vacate();
assert(ctx2.getStatus() === "Vacant", "Cancelling booking should return room to Vacant");

console.log("All Room State Pattern tests passed successfully!");

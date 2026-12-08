// PATTERN: State | CATEGORY: Behavioral | ROLE: Room State Lifecycle Transitions

export class IllegalTransitionError extends Error {
  constructor(fromState, action) {
    super(`Illegal State Transition: Cannot '${action}' when room is in '${fromState}' state.`);
    this.name = "IllegalTransitionError";
    this.fromState = fromState;
    this.action = action;
  }
}

class RoomState {
  constructor(name) {
    this.name = name;
  }
  book(room) {
    throw new IllegalTransitionError(this.name, "book");
  }
  occupy(room) {
    throw new IllegalTransitionError(this.name, "occupy");
  }
  startMaintenance(room) {
    throw new IllegalTransitionError(this.name, "startMaintenance");
  }
  vacate(room) {
    throw new IllegalTransitionError(this.name, "vacate");
  }
}

export class VacantState extends RoomState {
  constructor() {
    super("Vacant");
  }
  book(room) {
    room.setState(new BookedState());
  }
  occupy(room) {
    room.setState(new OccupiedState());
  }
  startMaintenance(room) {
    room.setState(new MaintenanceState());
  }
}

export class BookedState extends RoomState {
  constructor() {
    super("Booked");
  }
  occupy(room) {
    room.setState(new OccupiedState());
  }
  vacate(room) {
    room.setState(new VacantState());
  }
}

export class OccupiedState extends RoomState {
  constructor() {
    super("Occupied");
  }
  vacate(room) {
    room.setState(new VacantState());
  }
  startMaintenance(room) {
    room.setState(new MaintenanceState());
  }
}

export class MaintenanceState extends RoomState {
  constructor() {
    super("Maintenance");
  }
  vacate(room) {
    room.setState(new VacantState());
  }
}

export class RoomContext {
  constructor(roomNo = "A-204") {
    this.roomNo = roomNo;
    this.state = new VacantState();
    this.history = [`Initial state: Vacant (${new Date().toLocaleTimeString()})`];
  }

  setState(newState) {
    const oldStateName = this.state.name;
    this.state = newState;
    this.history.push(`${oldStateName} -> ${newState.name} (${new Date().toLocaleTimeString()})`);
  }

  getStateName() {
    return this.state.name;
  }

  book() {
    this.state.book(this);
  }
  occupy() {
    this.state.occupy(this);
  }
  startMaintenance() {
    this.state.startMaintenance(this);
  }
  vacate() {
    this.state.vacate(this);
  }
}

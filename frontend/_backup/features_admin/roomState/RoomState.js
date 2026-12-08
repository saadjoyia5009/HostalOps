// ============================================================================
// PATTERN: State | Category: Behavioral
// Room lifecycle state machine implementation for HostelOps Room Map (A3)
// ============================================================================

/**
 * Custom error thrown when an illegal state transition is attempted.
 */
export class IllegalTransitionError extends Error {
  constructor(message, currentStatus, attemptedAction) {
    super(message);
    this.name = "IllegalTransitionError";
    this.currentStatus = currentStatus;
    this.attemptedAction = attemptedAction;
  }
}

/**
 * Base State Class
 * // PATTERN: State | Category: Behavioral | Role: State
 */
export class RoomState {
  constructor(name) {
    if (this.constructor === RoomState) {
      throw new Error("Abstract class RoomState cannot be instantiated directly.");
    }
    this.name = name;
  }

  /**
   * Action: Book the room for a student
   * @param {RoomContext} context
   */
  book(context) {
    throw new IllegalTransitionError(
      `Cannot book a room that is currently in '${this.name}' state.`,
      this.name,
      "book",
    );
  }

  /**
   * Action: Occupy the room (student check-in / allotment finalized)
   * @param {RoomContext} context
   */
  occupy(context) {
    throw new IllegalTransitionError(
      `Cannot occupy room directly from '${this.name}' state.`,
      this.name,
      "occupy",
    );
  }

  /**
   * Action: Place the room under maintenance / repairs
   * @param {RoomContext} context
   */
  startMaintenance(context) {
    throw new IllegalTransitionError(
      `Cannot start maintenance while room is in '${this.name}' state.`,
      this.name,
      "startMaintenance",
    );
  }

  /**
   * Action: Vacate the room / cancel booking / complete maintenance
   * @param {RoomContext} context
   */
  vacate(context) {
    throw new IllegalTransitionError(
      `Cannot vacate room from '${this.name}' state.`,
      this.name,
      "vacate",
    );
  }

  /**
   * Returns list of permitted action names from this state
   * @returns {string[]}
   */
  getAllowedTransitions() {
    return [];
  }

  /**
   * Check if action is allowed from this state
   * @param {string} action
   * @returns {boolean}
   */
  canTransition(action) {
    return this.getAllowedTransitions().includes(action);
  }
}

/**
 * Concrete State: Vacant
 * A clean, unoccupied room ready to be booked or serviced.
 * // PATTERN: State | Category: Behavioral | Role: ConcreteState
 */
export class VacantState extends RoomState {
  constructor() {
    super("Vacant");
  }

  book(context) {
    context.setState(new BookedState());
    return "Room successfully reserved and marked as Booked.";
  }

  startMaintenance(context) {
    context.setState(new MaintenanceState());
    return "Room scheduled for maintenance inspection.";
  }

  occupy(context) {
    throw new IllegalTransitionError(
      "A vacant room cannot be occupied directly. It must be booked/allotted first.",
      this.name,
      "occupy",
    );
  }

  vacate(context) {
    throw new IllegalTransitionError(
      "Room is already vacant. No checkout needed.",
      this.name,
      "vacate",
    );
  }

  getAllowedTransitions() {
    return ["book", "startMaintenance"];
  }
}

/**
 * Concrete State: Booked
 * Reserved for a student awaiting move-in or payment clearance.
 * // PATTERN: State | Category: Behavioral | Role: ConcreteState
 */
export class BookedState extends RoomState {
  constructor() {
    super("Booked");
  }

  occupy(context) {
    context.setState(new OccupiedState());
    return "Student checked in. Room is now Occupied.";
  }

  vacate(context) {
    context.setState(new VacantState());
    return "Reservation cancelled. Room returned to Vacant status.";
  }

  book(context) {
    throw new IllegalTransitionError(
      "Room is already booked for an incoming resident.",
      this.name,
      "book",
    );
  }

  startMaintenance(context) {
    throw new IllegalTransitionError(
      "Cannot start maintenance on an active booking. Cancel or reassign the booking first.",
      this.name,
      "startMaintenance",
    );
  }

  getAllowedTransitions() {
    return ["occupy", "vacate"];
  }
}

/**
 * Concrete State: Occupied
 * Active resident living in the room.
 * // PATTERN: State | Category: Behavioral | Role: ConcreteState
 */
export class OccupiedState extends RoomState {
  constructor() {
    super("Occupied");
  }

  vacate(context) {
    context.setState(new VacantState());
    return "Resident checked out. Room is now Vacant and ready for cleaning.";
  }

  startMaintenance(context) {
    context.setState(new MaintenanceState());
    return "Room temporarily evacuated for urgent maintenance repairs.";
  }

  book(context) {
    throw new IllegalTransitionError(
      "Cannot book an occupied room. Bed is currently in use.",
      this.name,
      "book",
    );
  }

  occupy(context) {
    throw new IllegalTransitionError(
      "Room is already occupied by a resident.",
      this.name,
      "occupy",
    );
  }

  getAllowedTransitions() {
    return ["vacate", "startMaintenance"];
  }
}

/**
 * Concrete State: Maintenance (Under Maintenance)
 * Undergoing repairs, painting, or sanitization. No residents allowed.
 * // PATTERN: State | Category: Behavioral | Role: ConcreteState
 */
export class MaintenanceState extends RoomState {
  constructor() {
    super("Maintenance");
  }

  vacate(context) {
    context.setState(new VacantState());
    return "Maintenance work signed off. Room returned to Vacant inventory.";
  }

  book(context) {
    throw new IllegalTransitionError(
      "Room is undergoing repairs and cannot accept bookings.",
      this.name,
      "book",
    );
  }

  occupy(context) {
    throw new IllegalTransitionError(
      "Safety hazard: Cannot occupy a room currently under maintenance.",
      this.name,
      "occupy",
    );
  }

  startMaintenance(context) {
    throw new IllegalTransitionError(
      "Room is already in maintenance status.",
      this.name,
      "startMaintenance",
    );
  }

  getAllowedTransitions() {
    return ["vacate"];
  }
}

/**
 * Context Class
 * Maintains an instance of a ConcreteState subclass that defines the current state.
 * // PATTERN: State | Category: Behavioral | Role: Context
 */
export class RoomContext {
  constructor(room) {
    this.room = room || {};
    this.state = RoomContext.createState(this.room.status);
  }

  /**
   * Factory method to instantiate proper ConcreteState from status string
   * @param {string} statusName
   * @returns {RoomState}
   */
  static createState(statusName) {
    const normalized = (statusName || "").trim().toLowerCase();
    switch (normalized) {
      case "booked":
        return new BookedState();
      case "occupied":
        return new OccupiedState();
      case "maintenance":
      case "under maintenance":
        return new MaintenanceState();
      case "vacant":
      default:
        return new VacantState();
    }
  }

  /**
   * Transition to a new state and synchronize with the room entity
   * @param {RoomState} newState
   */
  setState(newState) {
    this.state = newState;
    if (this.room) {
      this.room.status = newState.name;
    }
  }

  getStatus() {
    return this.state.name;
  }

  getAllowedTransitions() {
    return this.state.getAllowedTransitions();
  }

  canTransition(action) {
    return this.state.canTransition(action);
  }

  book() {
    return this.state.book(this);
  }

  occupy() {
    return this.state.occupy(this);
  }

  startMaintenance() {
    return this.state.startMaintenance(this);
  }

  vacate() {
    return this.state.vacate(this);
  }

  /**
   * Generic execution trigger for UI buttons
   * @param {string} action
   * @returns {string} Result message
   */
  trigger(action) {
    if (typeof this[action] !== "function") {
      throw new IllegalTransitionError(
        `Action '${action}' is not supported by RoomContext.`,
        this.getStatus(),
        action,
      );
    }
    return this[action]();
  }
}

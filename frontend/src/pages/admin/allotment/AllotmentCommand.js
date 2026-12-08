// ============================================================================
// PATTERN: Command, Iterator, Facade | Category: GoF Behavioral & Structural
// Allotment Engine Command Stack, Bed Iterator & Allotment Facade
// ============================================================================
import { loadStore, saveStore } from "../../../services/storage";

/**
 * Iterator Pattern for Vacant Beds
 * // PATTERN: Iterator | Category: Behavioral | Role: ConcreteIterator
 */
export class VacantBedIterator {
  constructor(rooms) {
    this.vacantRooms = (rooms || []).filter((r) => r.status === "Vacant");
    this.currentIndex = 0;
  }

  hasNext() {
    return this.currentIndex < this.vacantRooms.length;
  }

  next() {
    if (!this.hasNext()) {
      return null;
    }
    const room = this.vacantRooms[this.currentIndex];
    this.currentIndex++;
    return {
      room,
      bedNo: `Bed 01`,
      label: `Room ${room.no} (${room.floor}) - Bed 01`,
    };
  }

  current() {
    if (this.vacantRooms.length === 0) return null;
    const room = this.vacantRooms[Math.min(this.currentIndex, this.vacantRooms.length - 1)];
    return {
      room,
      bedNo: `Bed 01`,
      label: `Room ${room.no} (${room.floor}) - Bed 01`,
    };
  }

  reset() {
    this.currentIndex = 0;
  }
}

/**
 * Base Command Interface
 * // PATTERN: Command | Category: Behavioral | Role: Command
 */
export class Command {
  execute() {
    throw new Error("execute() must be implemented");
  }

  undo() {
    throw new Error("undo() must be implemented");
  }
}

/**
 * Concrete Command: Allot Room
 * // PATTERN: Command | Category: Behavioral | Role: ConcreteCommand
 */
export class AllotRoomCommand extends Command {
  constructor({ student, room, bedNo, roomStore, billingStore }) {
    super();
    this.student = student;
    this.room = room;
    this.bedNo = bedNo || "Bed 01";
    this.roomStore = roomStore;
    this.billingStore = billingStore;
    this.timestamp = new Date().toLocaleTimeString();
    this.description = `Allot ${student.name} to Room ${room.no} (${this.bedNo})`;
    this.previousAllotment = null;
    this.generatedBillId = null;
  }

  execute() {
    // 1. Transition room state from Vacant -> Booked
    this.roomStore.transitionRoomState(this.room.id, "book");

    // 2. Cross-effect: Update student My Room (store.allotment)
    const store = loadStore();
    this.previousAllotment = store.allotment ? JSON.parse(JSON.stringify(store.allotment)) : null;

    const bedNumber = Number(String(this.bedNo).replace(/\D/g, "")) || 1;
    store.allotment = {
      studentName: this.student.name,
      rollNo: this.student.rollNo,
      roomNumber: this.room.no,
      roomType: this.room.type || "Double",
      floor: this.room.floor || "First floor",
      bedNo: bedNumber,
      allottedDate: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      expiryDate: "30 Jun 2027",
      status: "Active",
      roommates: [],
    };

    // 3. Cross-effect: Generate Deposit bill
    const depositAmount = Number(this.room.rent) || 12000;
    const depBillId = `bill-dep-${Date.now()}`;
    this.generatedBillId = depBillId;

    const depositBill = {
      id: depBillId,
      invoiceNo: `INV-DEP-${String(Date.now()).slice(-4)}`,
      student: this.student.name,
      rollNo: this.student.rollNo,
      roomNo: this.room.no,
      month: "Deposit",
      year: 2026,
      amount: depositAmount,
      total: depositAmount,
      status: "Due",
      dueDate: "2026-11-30",
      items: [
        {
          name: "Hostel Security Deposit (Refundable)",
          amount: depositAmount,
          category: "Deposit",
        },
      ],
      revisions: [
        {
          id: "rev-init",
          timestamp: new Date().toLocaleString(),
          by: "Admin",
          reason: `Security deposit generated upon allotment to Room ${this.room.no}`,
          amount: depositAmount,
        },
      ],
    };
    store.bills = [depositBill, ...(store.bills || [])];

    // 4. Cross-effect: Notification
    store.notifications = [
      {
        id: `notif-${Date.now()}`,
        title: `Welcome! Room ${this.room.no} (${this.bedNo}) has been allotted to you.`,
        category: "Room",
        read: false,
        date: "Just now",
      },
      ...(store.notifications || []),
    ];

    // 5. Cross-effect: Audit log
    store.auditLogs = [
      {
        id: `log-${Date.now()}`,
        text: `Room ${this.room.no} (${this.bedNo}) allotted to ${this.student.name}`,
        by: "Admin",
        timestamp: "Just now",
      },
      ...(store.auditLogs || []),
    ];

    saveStore(store);

    return {
      success: true,
      message: `Successfully allotted ${this.student.name} to Room ${this.room.no}!`,
    };
  }

  undo() {
    // Revert room state back to Vacant
    this.roomStore.transitionRoomState(this.room.id, "vacate");

    const store = loadStore();
    store.allotment = this.previousAllotment;

    if (this.generatedBillId) {
      store.bills = (store.bills || []).filter((b) => b.id !== this.generatedBillId);
    }

    store.auditLogs = [
      {
        id: `log-${Date.now()}`,
        text: `Undone allotment: Room ${this.room.no} cancelled for ${this.student.name}`,
        by: "Admin",
        timestamp: "Just now",
      },
      ...(store.auditLogs || []),
    ];

    saveStore(store);

    return {
      success: true,
      message: `Undone allotment: Room ${this.room.no} returned to Vacant inventory.`,
    };
  }
}

/**
 * Command History Invoker (Supports Undo / Redo stacks)
 * // PATTERN: Command | Category: Behavioral | Role: Invoker
 */
export class CommandHistory {
  constructor() {
    this.undoStack = [];
    this.redoStack = [];
  }

  execute(command) {
    const result = command.execute();
    this.undoStack.push(command);
    this.redoStack = [];
    return result;
  }

  canUndo() {
    return this.undoStack.length > 0;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }

  undo() {
    if (!this.canUndo()) return null;
    const command = this.undoStack.pop();
    const result = command.undo();
    this.redoStack.push(command);
    return { result, command };
  }

  redo() {
    if (!this.canRedo()) return null;
    const command = this.redoStack.pop();
    const result = command.execute();
    this.undoStack.push(command);
    return { result, command };
  }

  getHistory() {
    return [...this.undoStack];
  }
}

export const globalCommandHistory = new CommandHistory();

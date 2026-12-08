// Services layer: allotmentService
import { loadStore, saveStore } from "./storage";
import { roomService } from "./roomService";

/**
 * Iterator Pattern for Vacant Beds
 */
export class VacantBedIterator {
  constructor(rooms = []) {
    this.vacantRooms = (rooms || []).filter((r) => r.status === "Vacant");
    this.currentIndex = 0;
  }

  hasNext() {
    return this.currentIndex < this.vacantRooms.length;
  }

  next() {
    if (!this.hasNext()) return null;
    const room = this.vacantRooms[this.currentIndex];
    this.currentIndex++;
    return {
      room,
      bedNo: "Bed 01",
      label: `Room ${room.no} (${room.floor}) - Bed 01`,
    };
  }

  current() {
    if (this.vacantRooms.length === 0) return null;
    const room = this.vacantRooms[Math.min(this.currentIndex, this.vacantRooms.length - 1)];
    return {
      room,
      bedNo: "Bed 01",
      label: `Room ${room.no} (${room.floor}) - Bed 01`,
    };
  }

  reset() {
    this.currentIndex = 0;
  }
}

/**
 * Command History Stack (Undo / Redo)
 */
class CommandHistory {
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

/**
 * Allotment Command
 */
export class AllotRoomCommand {
  constructor({ student, room, bedNo = "Bed 01", by = "Admin" }) {
    this.student = student;
    this.room = room;
    this.bedNo = bedNo;
    this.by = by;
    this.timestamp = new Date().toLocaleTimeString();
    this.description = `Allot ${student.name} to Room ${room.no} (${bedNo})`;
    this.previousAllotment = null;
    this.generatedBillId = null;
  }

  execute() {
    const store = loadStore();

    // 1. Transition room state from Vacant -> Booked
    const roomIndex = (store.rooms || []).findIndex((r) => r.id === this.room.id);
    if (roomIndex !== -1) {
      store.rooms[roomIndex] = {
        ...store.rooms[roomIndex],
        status: "Booked",
      };
    }

    // 2. Update student My Room (store.allotment)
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

    // 3. Generate Security Deposit bill (Cross-effect)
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
          by: this.by,
          reason: `Initial deposit bill generated on allotment to Room ${this.room.no}`,
          amount: depositAmount,
        },
      ],
    };
    store.bills = [depositBill, ...(store.bills || [])];

    // 4. Dispatch welcome notification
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

    // 5. Append to audit log
    store.auditLogs = [
      {
        id: `log-${Date.now()}`,
        text: `Room ${this.room.no} (${this.bedNo}) allotted to ${this.student.name}`,
        by: this.by,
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
    const store = loadStore();

    // 1. Revert room status back to Vacant
    const roomIndex = (store.rooms || []).findIndex((r) => r.id === this.room.id);
    if (roomIndex !== -1) {
      store.rooms[roomIndex] = {
        ...store.rooms[roomIndex],
        status: "Vacant",
      };
    }

    // 2. Revert student My Room
    store.allotment = this.previousAllotment;

    // 3. Remove generated deposit bill
    if (this.generatedBillId) {
      store.bills = (store.bills || []).filter((b) => b.id !== this.generatedBillId);
    }

    // 4. Audit log entry for undo
    store.auditLogs = [
      {
        id: `log-${Date.now()}`,
        text: `Undone allotment: Room ${this.room.no} cancelled for ${this.student.name}`,
        by: this.by,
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

export const allotmentService = {
  async getAllotmentData() {
    const store = loadStore();
    return {
      allotment: store.allotment || null,
      rooms: store.rooms || [],
      students: store.students || [],
      history: globalCommandHistory.getHistory(),
      canUndo: globalCommandHistory.canUndo(),
      canRedo: globalCommandHistory.canRedo(),
    };
  },

  async allotStudent({ student, room, bedNo = "Bed 01", by = "Admin" }) {
    const command = new AllotRoomCommand({ student, room, bedNo, by });
    return globalCommandHistory.execute(command);
  },

  async undo() {
    return globalCommandHistory.undo();
  },

  async redo() {
    return globalCommandHistory.redo();
  },

  canUndo() {
    return globalCommandHistory.canUndo();
  },

  canRedo() {
    return globalCommandHistory.canRedo();
  },

  getHistory() {
    return globalCommandHistory.getHistory();
  },
};

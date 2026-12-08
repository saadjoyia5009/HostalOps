// PATTERN: Command | CATEGORY: Behavioral | ROLE: Reversible Allotment & Undo Execution

export class Command {
  execute() {
    throw new Error("execute() required");
  }
  undo() {
    throw new Error("undo() required");
  }
}

export class AllotRoomCommand extends Command {
  constructor(bedGrid, bedId, studentName) {
    super();
    this.name = "AllotRoomCommand";
    this.bedGrid = bedGrid;
    this.bedId = bedId;
    this.studentName = studentName;
    this.previousState = null;
  }

  execute() {
    this.previousState = { ...this.bedGrid.getBed(this.bedId) };
    this.bedGrid.updateBed(this.bedId, { status: "Occupied", occupant: this.studentName });
    return `Allotted Bed ${this.bedId} to ${this.studentName}`;
  }

  undo() {
    this.bedGrid.updateBed(this.bedId, this.previousState);
    return `Rolled back allotment of Bed ${this.bedId} (restored to ${this.previousState.status})`;
  }
}

export class TransferRoomCommand extends Command {
  constructor(bedGrid, fromBedId, toBedId) {
    super();
    this.name = "TransferRoomCommand";
    this.bedGrid = bedGrid;
    this.fromBedId = fromBedId;
    this.toBedId = toBedId;
    this.previousFrom = null;
    this.previousTo = null;
  }

  execute() {
    this.previousFrom = { ...this.bedGrid.getBed(this.fromBedId) };
    this.previousTo = { ...this.bedGrid.getBed(this.toBedId) };

    const student = this.previousFrom.occupant;
    this.bedGrid.updateBed(this.fromBedId, { status: "Vacant", occupant: null });
    this.bedGrid.updateBed(this.toBedId, { status: "Occupied", occupant: student });
    return `Transferred ${student} from Bed ${this.fromBedId} -> Bed ${this.toBedId}`;
  }

  undo() {
    this.bedGrid.updateBed(this.fromBedId, this.previousFrom);
    this.bedGrid.updateBed(this.toBedId, this.previousTo);
    return `Reversed transfer of Bed ${this.fromBedId} & Bed ${this.toBedId}`;
  }
}

export class CancelRoomCommand extends Command {
  constructor(bedGrid, bedId) {
    super();
    this.name = "CancelRoomCommand";
    this.bedGrid = bedGrid;
    this.bedId = bedId;
    this.previousState = null;
  }

  execute() {
    this.previousState = { ...this.bedGrid.getBed(this.bedId) };
    this.bedGrid.updateBed(this.bedId, { status: "Vacant", occupant: null });
    return `Cancelled booking on Bed ${this.bedId} (released to Vacant)`;
  }

  undo() {
    this.bedGrid.updateBed(this.bedId, this.previousState);
    return `Restored cancelled Bed ${this.bedId}`;
  }
}

export class CommandHistory {
  constructor() {
    this.undoStack = [];
    this.redoStack = [];
  }

  executeCommand(cmd) {
    const result = cmd.execute();
    this.undoStack.push(cmd);
    this.redoStack = []; // Clears redo when new command is issued
    return result;
  }

  undo() {
    if (this.undoStack.length === 0) return null;
    const cmd = this.undoStack.pop();
    const result = cmd.undo();
    this.redoStack.push(cmd);
    return result;
  }

  redo() {
    if (this.redoStack.length === 0) return null;
    const cmd = this.redoStack.pop();
    const result = cmd.execute();
    this.undoStack.push(cmd);
    return result;
  }

  canUndo() {
    return this.undoStack.length > 0;
  }
  canRedo() {
    return this.redoStack.length > 0;
  }
}

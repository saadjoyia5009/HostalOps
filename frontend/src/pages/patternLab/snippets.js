// Real class source snippets for all 20 patterns in HostelOps
// Each snippet represents 15-35 lines of production-quality JavaScript/ES6 code

export const SNIPPETS = {
  "abstract-factory": `// Abstract Factory Pattern: Room & Rent Family Generation
class RoomAbstractFactory {
  createBedSpec() { throw new Error("createBedSpec() must be implemented"); }
  createRentPlan() { throw new Error("createRentPlan() must be implemented"); }
  createFacilities() { throw new Error("createFacilities() must be implemented"); }
}

export class SingleRoomFactory extends RoomAbstractFactory {
  createBedSpec() {
    return { beds: 1, type: "Single Deluxe", dimension: "3x6 ft" };
  }
  createRentPlan() {
    return { baseRent: 18000, billingCycle: "Monthly", securityDeposit: 25000 };
  }
  createFacilities() {
    return ["Attached Bath", "Private Desk", "AC Sockets"];
  }
}

export class DoubleRoomFactory extends RoomAbstractFactory {
  createBedSpec() {
    return { beds: 2, type: "Shared Bunk", dimension: "3x6 ft" };
  }
  createRentPlan() {
    return { baseRent: 12000, billingCycle: "Monthly", securityDeposit: 15000 };
  }
  createFacilities() {
    return ["Shared Cupboards", "Twin Study Chairs", "Fan Included"];
  }
}

export class TripleRoomFactory extends RoomAbstractFactory {
  createBedSpec() {
    return { beds: 3, type: "Triple Economy", dimension: "3x6 ft" };
  }
  createRentPlan() {
    return { baseRent: 9000, billingCycle: "Monthly", securityDeposit: 10000 };
  }
  createFacilities() {
    return ["Common Balcony Access", "Triple Wardrobe", "Study Corner"];
  }
}`,

  "factory-method": `// Factory Method Pattern: Multi-Type Hostel Invoice Creator
class BillCreator {
  // Factory Method
  createBill(student, roomNo, baseAmount) {
    throw new Error("createBill() must be implemented by subclasses");
  }

  generateInvoice(student, roomNo, baseAmount) {
    const bill = this.createBill(student, roomNo, baseAmount);
    bill.invoiceNo = \`INV-\${Date.now().toString().slice(-6)}\`;
    bill.status = "Unpaid";
    return bill;
  }
}

export class MonthlyBillCreator extends BillCreator {
  createBill(student, roomNo, baseAmount) {
    return {
      type: "Monthly Regular",
      student,
      roomNo,
      amount: baseAmount,
      items: [{ name: "Room Rent", amount: baseAmount, category: "Rent" }]
    };
  }
}

export class DepositBillCreator extends BillCreator {
  createBill(student, roomNo, baseAmount) {
    return {
      type: "Security Deposit",
      student,
      roomNo,
      amount: baseAmount * 1.5,
      items: [{ name: "Refundable Hostel Deposit", amount: baseAmount * 1.5, category: "Deposit" }]
    };
  }
}`,

  builder: `// Builder Pattern: Incremental Multi-Item Invoice Construction
export class BillBuilder {
  constructor(student, rollNo) {
    this.bill = {
      id: \`bill-\${Date.now()}\`,
      student,
      rollNo,
      month: "Current",
      items: [],
      discount: 0,
      total: 0,
    };
  }

  setPeriod(month, year = 2026) {
    this.bill.month = month;
    this.bill.year = year;
    return this;
  }

  addRent(roomNo, amount) {
    this.bill.roomNo = roomNo;
    this.bill.items.push({ name: \`Room Rent (\${roomNo})\`, amount: Number(amount), category: "Rent" });
    return this;
  }

  addMessPlan(amount = 5200) {
    this.bill.items.push({ name: "Hostel Dining Plan", amount: Number(amount), category: "Mess" });
    return this;
  }

  addUtility(name, amount) {
    this.bill.items.push({ name, amount: Number(amount), category: "Utility" });
    return this;
  }

  applyDiscount(discountAmount) {
    this.bill.discount = Number(discountAmount);
    return this;
  }

  build() {
    const subtotal = this.bill.items.reduce((sum, item) => sum + item.amount, 0);
    this.bill.total = Math.max(0, subtotal - this.bill.discount);
    this.bill.amount = this.bill.total;
    return this.bill;
  }
}`,

  prototype: `// Prototype Pattern: Deep Cloned Dining Schedule Replication
export class MenuPrototype {
  clone() {
    throw new Error("clone() must be implemented");
  }
}

export class WeeklyMenu extends MenuPrototype {
  constructor(cycleName, days = {}) {
    super();
    this.cycleName = cycleName;
    this.days = days;
  }

  setMeal(day, mealType, dish) {
    if (!this.days[day]) this.days[day] = {};
    this.days[day][mealType] = dish;
  }

  // Prototype Deep Clone Implementation
  clone() {
    const clonedDays = JSON.parse(JSON.stringify(this.days));
    return new WeeklyMenu(\`Clone of \${this.cycleName}\`, clonedDays);
  }

  printSummary() {
    return Object.entries(this.days).map(([day, meals]) => ({
      day,
      lunch: meals.lunch,
      dinner: meals.dinner,
    }));
  }
}`,

  singleton: `// Singleton Pattern: Global Unified Hostel Configuration
export class SettingsManager {
  static #instance = null;

  constructor() {
    if (SettingsManager.#instance) {
      return SettingsManager.#instance;
    }
    this.settings = {
      feePercent: 5,
      graceDays: 5,
      dueDay: 10,
      roomRates: { Single: 18000, Double: 12000, Triple: 9000 },
      messRate: 5200,
    };
    this.instanceId = "HC-7f3a9";
    SettingsManager.#instance = this;
  }

  static getInstance() {
    if (!SettingsManager.#instance) {
      SettingsManager.#instance = new SettingsManager();
    }
    return SettingsManager.#instance;
  }

  getFeePercent() { return this.settings.feePercent; }
  getGraceDays() { return this.settings.graceDays; }

  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    return this.settings;
  }
}`,

  composite: `// Composite Pattern: Hostel → Floor → Room → Bed Hierarchy
class HostelComponent {
  getName() { throw new Error("getName() required"); }
  getVacantCount() { throw new Error("getVacantCount() required"); }
  getTotalBeds() { throw new Error("getTotalBeds() required"); }
}

export class BedLeaf extends HostelComponent {
  constructor(bedNo, status = "Vacant") {
    super();
    this.bedNo = bedNo;
    this.status = status;
  }
  getName() { return \`Bed \${this.bedNo}\`; }
  getVacantCount() { return this.status === "Vacant" ? 1 : 0; }
  getTotalBeds() { return 1; }
}

export class HostelComposite extends HostelComponent {
  constructor(name) {
    super();
    this.name = name;
    this.children = [];
  }
  add(component) { this.children.push(component); }
  getName() { return this.name; }
  getVacantCount() {
    return this.children.reduce((acc, c) => acc + c.getVacantCount(), 0);
  }
  getTotalBeds() {
    return this.children.reduce((acc, c) => acc + c.getTotalBeds(), 0);
  }
}`,

  facade: `// Facade Pattern: Unified Allotment Transaction Coordinator
export class AllotmentFacade {
  constructor(roomService, billingService, auditService, notifService) {
    this.roomService = roomService;
    this.billingService = billingService;
    this.auditService = auditService;
    this.notifService = notifService;
  }

  async allotRoom(student, targetRoom) {
    // Step 1: Enforce Room State transition to Occupied
    await this.roomService.transitionRoomState(targetRoom.id, "allot");

    // Step 2: Auto-generate First Cycle Deposit & Rent Invoice
    const bill = await this.billingService.createBill({
      student: student.name,
      rollNo: student.rollNo,
      roomNo: targetRoom.no,
      amount: targetRoom.rent,
      type: "Allotment Advance",
    });

    // Step 3: Dispatch Student Notification
    await this.notifService.createNotification({
      title: \`Room \${targetRoom.no} assigned to you successfully.\`,
      studentId: student.id,
    });

    // Step 4: Record Immutable Audit Log
    await this.auditService.addLog(\`Room \${targetRoom.no} allotted to \${student.name}\`, "Admin");

    return { success: true, room: targetRoom, invoice: bill };
  }
}`,

  decorator: `// Decorator Pattern: Dynamic Room Facility Rent Add-ons
class RentPlan {
  getCost() { throw new Error("getCost() required"); }
  getDescription() { throw new Error("getDescription() required"); }
}

export class BaseRentPlan extends RentPlan {
  constructor(baseRent = 12000) {
    super();
    this.baseRent = baseRent;
  }
  getCost() { return this.baseRent; }
  getDescription() { return "Standard Room Rent"; }
}

class FacilityDecorator extends RentPlan {
  constructor(rentPlan) {
    super();
    this.rentPlan = rentPlan;
  }
}

export class ACDecorator extends FacilityDecorator {
  getCost() { return this.rentPlan.getCost() + 4500; }
  getDescription() { return \`\${this.rentPlan.getDescription()} + AC Usage\`; }
}

export class WifiDecorator extends FacilityDecorator {
  getCost() { return this.rentPlan.getCost() + 800; }
  getDescription() { return \`\${this.rentPlan.getDescription()} + High-Speed Fiber\`; }
}`,

  proxy: `// Proxy Pattern: Lazy Image Placeholder & Access Control
export class SmartImageProxy {
  constructor(realUrl, fallbackPlaceholder = "/images/common-area.webp") {
    this.realUrl = realUrl;
    this.fallbackPlaceholder = fallbackPlaceholder;
    this.loaded = false;
    this.cache = new Map();
  }

  loadWithIntersectionObserver(element, onLoadedCallback) {
    if (this.cache.has(this.realUrl)) {
      element.src = this.cache.get(this.realUrl);
      this.loaded = true;
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const img = new Image();
        img.src = this.realUrl;
        img.onload = () => {
          this.cache.set(this.realUrl, this.realUrl);
          element.src = this.realUrl;
          this.loaded = true;
          onLoadedCallback && onLoadedCallback();
        };
        img.onerror = () => {
          element.src = this.fallbackPlaceholder;
        };
        observer.disconnect();
      }
    });

    observer.observe(element);
  }
}`,

  adapter: `// Adapter Pattern: 1Link & JazzCash Payment Schema Normalizer
export class PaymentGatewayAdapter {
  static adaptOneLink(rawPayload) {
    return {
      transactionId: rawPayload.trn_ref_no,
      studentId: rawPayload.cust_id,
      amount: Number(rawPayload.amount_pkr),
      gateway: "1Link Interbank",
      status: rawPayload.resp_code === "00" ? "Paid" : "Failed",
      timestamp: new Date(rawPayload.auth_timestamp).toLocaleString(),
    };
  }

  static adaptJazzCash(rawPayload) {
    return {
      transactionId: rawPayload.pp_TxnRefNo,
      studentId: rawPayload.pp_BillReference,
      amount: Number(rawPayload.pp_Amount) / 100, // JazzCash uses paisa
      gateway: "JazzCash Mobile",
      status: rawPayload.pp_ResponseCode === "000" ? "Paid" : "Failed",
      timestamp: rawPayload.pp_TxnDateTime,
    };
  }
}`,

  bridge: `// Bridge Pattern: Decoupling Notice Content from Transport Channels
class NotificationSender {
  deliver(recipient, message) { throw new Error("deliver() required"); }
}

export class InAppSender extends NotificationSender {
  deliver(recipient, message) {
    return \`[In-App Banner] \${recipient}: \${message}\`;
  }
}

export class SmsSender extends NotificationSender {
  deliver(recipient, message) {
    return \`[Telco SMS Gateway] Sending to \${recipient}: "\${message.slice(0, 160)}"\`;
  }
}

export class NoticeAbstraction {
  constructor(sender) {
    this.sender = sender;
  }
  broadcast(recipient, message) {
    return this.sender.deliver(recipient, message);
  }
}

export class UrgentNotice extends NoticeAbstraction {
  broadcast(recipient, message) {
    const priorityMsg = \`[URGENT ATTENTION] \${message}\`;
    return this.sender.deliver(recipient, priorityMsg);
  }
}`,

  state: `// State Pattern: Strict Room State Lifecycle & Transitions
class RoomState {
  allot(room) { throw new Error(\`Cannot allot from \${this.constructor.name}\`); }
  book(room) { throw new Error(\`Cannot book from \${this.constructor.name}\`); }
  markRepair(room) { throw new Error(\`Cannot repair from \${this.constructor.name}\`); }
  resolve(room) { throw new Error(\`Cannot resolve from \${this.constructor.name}\`); }
}

export class VacantState extends RoomState {
  allot(room) { room.setState(new OccupiedState()); }
  book(room) { room.setState(new BookedState()); }
  markRepair(room) { room.setState(new MaintenanceState()); }
}

export class OccupiedState extends RoomState {
  checkout(room) { room.setState(new VacantState()); }
  markRepair(room) { room.setState(new MaintenanceState()); }
}

export class MaintenanceState extends RoomState {
  resolve(room) { room.setState(new VacantState()); }
}

export class BookedState extends RoomState {
  allot(room) { room.setState(new OccupiedState()); }
  cancel(room) { room.setState(new VacantState()); }
}`,

  strategy: `// Strategy Pattern: Dynamic Dining Fee Calculation Strategies
class DiningBillingStrategy {
  calculate(baseRate, daysPresent, mealsTaken) {
    throw new Error("calculate() required");
  }
}

export class FlatRateStrategy extends DiningBillingStrategy {
  calculate(baseRate) {
    return baseRate; // Flat Rs. 5,200 standard monthly mess fee
  }
}

export class PerMealRateStrategy extends DiningBillingStrategy {
  calculate(baseRate, daysPresent, mealsTaken = 0) {
    const costPerMeal = 120;
    return mealsTaken * costPerMeal;
  }
}

export class GuestMealStrategy extends DiningBillingStrategy {
  calculate(baseRate, daysPresent, mealsTaken, guestMealCount = 0) {
    return baseRate + (guestMealCount * 400);
  }
}`,

  "chain-of-responsibility": `// Chain of Responsibility: Statutory Repair Approval Limits
class ComplaintApprovalHandler {
  setNext(handler) {
    this.next = handler;
    return handler;
  }

  handle(complaint) {
    if (this.next) return this.next.handle(complaint);
    return { status: "Approved", authorizedBy: "Executive Board" };
  }
}

export class SupervisorHandler extends ComplaintApprovalHandler {
  handle(complaint) {
    if (complaint.cost <= 5000) {
      return { status: "Approved", authorizedBy: "Supervisor (One-Click)", remarks: complaint.remark };
    }
    return super.handle(complaint);
  }
}

export class ManagementHandler extends ComplaintApprovalHandler {
  handle(complaint) {
    if (complaint.cost <= 25000) {
      return { status: "Approved", authorizedBy: "Hostel Management", remarks: complaint.remark };
    }
    return super.handle(complaint);
  }
}

export class CommitteeHandler extends ComplaintApprovalHandler {
  handle(complaint) {
    return { status: "Approved", authorizedBy: "Procurement Committee", ref: complaint.refNo };
  }
}`,

  observer: `// Observer Pattern: Event Emitter & Fanout Subscribers
export class StorageEventEmitter {
  constructor() {
    this.subscribers = new Set();
  }

  subscribe(listener) {
    this.subscribers.add(listener);
    return () => this.subscribers.delete(listener);
  }

  emit(eventType, payload) {
    this.subscribers.forEach((fn) => {
      try {
        fn(eventType, payload);
      } catch (err) {
        console.error("Observer notification error", err);
      }
    });
  }
}

// 3-Subscriber Fanout Implementation
export function setupBroadcastSubscribers(emitter) {
  emitter.subscribe((event, data) => {
    // 1. Notification subscriber
    console.log("[Observer 1] Dispatched student in-app notification:", data);
  });
  emitter.subscribe((event, data) => {
    // 2. WebSocket push subscriber
    console.log("[Observer 2] Pushed realtime socket event:", event);
  });
  emitter.subscribe((event, data) => {
    // 3. Immutable audit subscriber
    console.log("[Observer 3] Appended to system audit log:", data);
  });
}`,

  command: `// Command Pattern: Reversible Room Allotment Execution
class Command {
  execute() { throw new Error("execute() required"); }
  undo() { throw new Error("undo() required"); }
}

export class AllotRoomCommand extends Command {
  constructor(roomService, studentId, roomNo) {
    super();
    this.roomService = roomService;
    this.studentId = studentId;
    this.roomNo = roomNo;
    this.previousRoomState = null;
  }

  async execute() {
    this.previousRoomState = await this.roomService.getRoomByNo(this.roomNo);
    await this.roomService.updateRoom(this.roomNo, { status: "Occupied", occupantId: this.studentId });
    return \`Allotted \${this.roomNo} to \${this.studentId}\`;
  }

  async undo() {
    if (this.previousRoomState) {
      await this.roomService.updateRoom(this.roomNo, this.previousRoomState);
      return \`Rolled back allotment of \${this.roomNo}\`;
    }
  }
}

export class CommandInvoker {
  constructor() {
    this.history = [];
    this.redoStack = [];
  }
  async runCommand(cmd) {
    const res = await cmd.execute();
    this.history.push(cmd);
    this.redoStack = [];
    return res;
  }
  async undo() {
    const cmd = this.history.pop();
    if (cmd) {
      const res = await cmd.undo();
      this.redoStack.push(cmd);
      return res;
    }
  }
}`,

  memento: `// Memento Pattern: Immutable Invoice Snapshot & Rollback
export class BillMemento {
  constructor(stateSnapshot) {
    this.snapshot = JSON.parse(JSON.stringify(stateSnapshot));
    this.timestamp = new Date().toISOString();
  }
  getState() { return this.snapshot; }
}

export class BillOriginator {
  constructor(billData) {
    this.state = billData;
  }

  applyCorrection(discount, newAmount) {
    this.state.discount = discount;
    this.state.total = newAmount;
    this.state.amount = newAmount;
  }

  saveToMemento() {
    return new BillMemento(this.state);
  }

  restoreFromMemento(memento) {
    this.state = memento.getState();
  }
}

export class BillCaretaker {
  constructor() {
    this.revisions = [];
  }
  addMemento(memento) { this.revisions.push(memento); }
  getPrevious() { return this.revisions.pop(); }
}`,

  "template-method": `// Template Method Pattern: Invariant Student Onboarding Workflow
export class StudentOnboardingWorkflow {
  // Invariant Template Method
  async onboardStudent(studentData) {
    this.validateProfile(studentData);
    await this.verifyEligibility(studentData);
    const regCode = this.generateRegCode(studentData);
    await this.assignDefaultDorm(studentData, regCode);
    this.dispatchWelcomeNotification(studentData);
    return regCode;
  }

  validateProfile(student) {
    if (!student.name || !student.rollNo) throw new Error("Invalid student profile");
  }

  // Hook step to be customized by subclasses
  async verifyEligibility(student) {
    return true; // standard resident
  }

  generateRegCode(student) {
    return \`STD-\${student.rollNo}-\${Math.floor(Math.random() * 900 + 100)}\`;
  }

  async assignDefaultDorm(student, code) {
    console.log(\`Assigning default dorm queue for \${code}\`);
  }

  dispatchWelcomeNotification(student) {
    console.log(\`Welcome to HostelOps, \${student.name}\`);
  }
}`,

  iterator: `// Iterator Pattern: Traversing Vacant Hostel Beds
export class VacantBedIterator {
  constructor(rooms = []) {
    this.rooms = rooms;
    this.vacantBeds = [];
    this.index = 0;
    this._collectVacantBeds();
  }

  _collectVacantBeds() {
    this.vacantBeds = [];
    this.rooms.forEach((r) => {
      if (r.status === "Vacant") {
        const bedCount = Number(r.beds) || 1;
        for (let b = 1; b <= bedCount; b++) {
          this.vacantBeds.push({ roomId: r.id, roomNo: r.no, floor: r.floor, bedNo: b });
        }
      }
    });
  }

  hasNext() {
    return this.index < this.vacantBeds.length;
  }

  next() {
    if (!this.hasNext()) return null;
    return this.vacantBeds[this.index++];
  }

  reset() {
    this.index = 0;
  }
}`,

  visitor: `// Visitor Pattern: Analytical Reporting Over Rooms and Bills
export class ReportVisitor {
  visitRoom(room) {}
  visitBill(bill) {}
  getResult() {}
}

export class OccupancyReportVisitor extends ReportVisitor {
  constructor() {
    super();
    this.totalBeds = 0;
    this.occupiedBeds = 0;
  }
  visitRoom(room) {
    const beds = Number(room.beds) || 1;
    this.totalBeds += beds;
    if (room.status === "Occupied" || room.status === "Booked") {
      this.occupiedBeds += beds;
    }
  }
  getResult() {
    const rate = this.totalBeds ? Math.round((this.occupiedBeds / this.totalBeds) * 100) : 0;
    return { totalBeds: this.totalBeds, occupied: this.occupiedBeds, occupancyRate: rate };
  }
}

export class RevenueVisitor extends ReportVisitor {
  constructor() {
    super();
    this.totalCollected = 0;
  }
  visitBill(bill) {
    if (bill.status === "Paid") {
      this.totalCollected += Number(bill.amount) || 0;
    }
  }
  getResult() {
    return { collectedRevenue: this.totalCollected };
  }
}`,
};

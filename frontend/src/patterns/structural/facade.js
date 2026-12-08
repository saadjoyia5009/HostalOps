// PATTERN: Facade | CATEGORY: Structural | ROLE: Subsystem Orchestration

export class MockRoomSubsystem {
  lockVacantBed(roomNo) {
    return {
      step: "1. RoomSubsystem",
      action: `Locked Room ${roomNo} bed and changed state Vacant -> Occupied`,
    };
  }
}

export class MockStudentSubsystem {
  assignResident(studentName, rollNo, roomNo) {
    return {
      step: "2. StudentSubsystem",
      action: `Assigned ${studentName} (${rollNo}) as primary occupant of Room ${roomNo}`,
    };
  }
}

export class MockBillingSubsystem {
  generateDepositBill(studentName, rent) {
    return {
      step: "3. BillingSubsystem",
      action: `Issued Security Deposit (Rs. ${rent}) + 1st Month Rent Invoice`,
    };
  }
}

export class MockNotificationSubsystem {
  sendWelcomeNotification(studentName, roomNo) {
    return {
      step: "4. NotificationSubsystem",
      action: `Dispatched student onboarding SMS & in-app alert for Room ${roomNo}`,
    };
  }
}

export class MockAuditSubsystem {
  recordAuditEntry(actor, action) {
    return {
      step: "5. AuditSubsystem",
      action: `Logged immutable audit event: [${actor}] ${action}`,
    };
  }
}

export class AllotmentFacade {
  constructor() {
    this.rooms = new MockRoomSubsystem();
    this.students = new MockStudentSubsystem();
    this.billing = new MockBillingSubsystem();
    this.notifications = new MockNotificationSubsystem();
    this.audit = new MockAuditSubsystem();
  }

  // Single unified method running all 5 subsystems
  allotRoom(studentName, rollNo, roomNo, rent = 12000) {
    const logs = [];
    logs.push(this.rooms.lockVacantBed(roomNo));
    logs.push(this.students.assignResident(studentName, rollNo, roomNo));
    logs.push(this.billing.generateDepositBill(studentName, rent));
    logs.push(this.notifications.sendWelcomeNotification(studentName, roomNo));
    logs.push(this.audit.recordAuditEntry("Admin", `Allotted ${roomNo} to ${studentName}`));
    return { success: true, logs };
  }
}

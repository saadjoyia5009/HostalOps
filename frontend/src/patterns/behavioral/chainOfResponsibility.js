// PATTERN: Chain of Responsibility | CATEGORY: Behavioral | ROLE: Statutory Expenditure Clearance Chain

export class ApprovalHandler {
  setNext(handler) {
    this.next = handler;
    return handler;
  }

  process(cost, payload = {}) {
    if (this.next) {
      return this.next.process(cost, payload);
    }
    return {
      handled: false,
      level: "None",
      reason: "Request exceeds highest clearance threshold.",
    };
  }
}

export class SupervisorHandler extends ApprovalHandler {
  canHandle(cost) {
    return cost <= 5000;
  }

  process(cost, payload = {}) {
    if (this.canHandle(cost)) {
      return {
        handled: true,
        level: "Supervisor",
        limit: "Up to Rs. 5,000",
        requiredInputs: ["One-Click Clearance"],
        actionTaken: `Authorized immediately by Floor Supervisor for routine repair (Rs. ${cost.toLocaleString()}).`,
      };
    }
    return super.process(cost, payload);
  }
}

export class ManagementHandler extends ApprovalHandler {
  canHandle(cost) {
    return cost > 5000 && cost <= 25000;
  }

  process(cost, payload = {}) {
    if (this.canHandle(cost)) {
      return {
        handled: true,
        level: "Management",
        limit: "Rs. 5,001 - Rs. 25,000",
        requiredInputs: ["Written Justification Remarks"],
        actionTaken: `Authorized by Hostel Management: "${payload.remarks || "Work order verified with vendor quote"}".`,
      };
    }
    return super.process(cost, payload);
  }
}

export class CommitteeHandler extends ApprovalHandler {
  canHandle(cost) {
    return cost > 25000;
  }

  process(cost, payload = {}) {
    return {
      handled: true,
      level: "Committee",
      limit: "Over Rs. 25,000",
      requiredInputs: ["Formal Quote Estimate", "Statutory Committee Ref #"],
      actionTaken: `Procurement Committee Clearance approved under Ref: ${payload.refNo || "CMT-2026-88"} for Rs. ${cost.toLocaleString()}.`,
    };
  }
}

export function createApprovalChain() {
  const supervisor = new SupervisorHandler();
  const management = new ManagementHandler();
  const committee = new CommitteeHandler();

  supervisor.setNext(management).setNext(committee);
  return { chain: supervisor, supervisor, management, committee };
}

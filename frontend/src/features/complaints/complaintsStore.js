// ============================================================================
// PATTERN: Chain of Responsibility | Category: Behavioral
// Centralized Reactive Complaints Store for Students and Admin Staff
// ============================================================================

import { useState, useEffect } from "react";

const initialComplaints = [
  {
    id: "cmp-101",
    title: "Water pressure issue in washroom",
    description:
      "The overhead water tap has very low pressure in the morning, making it hard to take a shower before classes.",
    category: "Plumbing",
    priority: "High",
    status: "In Review",
    level: "Supervisor",
    cost: 1800,
    date: "Today, 09:30 AM",
    student: "Ayesha Khan",
    rollNo: "FA2200",
    roomNo: "A-204",
    history: [
      {
        step: "Submitted",
        timestamp: "Today, 09:30 AM",
        by: "Ayesha Khan",
        remark: "Complaint filed by resident",
      },
      {
        step: "Supervisor Review",
        timestamp: "Today, 10:15 AM",
        by: "Admin",
        remark: "Maintenance plumber assigned for inspection",
      },
    ],
  },
  {
    id: "cmp-102",
    title: "Study desk chair wheel broken",
    description:
      "One of the castor wheels on the desk chair has completely snapped off. Needs replacement or repair.",
    category: "Furniture",
    priority: "Medium",
    status: "New",
    level: "Supervisor",
    cost: 850,
    date: "Yesterday",
    student: "Hamza Ali",
    rollNo: "FA2201",
    roomNo: "B-108",
    history: [
      {
        step: "Submitted",
        timestamp: "Yesterday, 04:20 PM",
        by: "Hamza Ali",
        remark: "Complaint filed by resident",
      },
    ],
  },
  {
    id: "cmp-103",
    title: "Wi-Fi router reboot loop on 2nd Floor",
    description: "The corridor access point keeps disconnecting every 5 minutes.",
    category: "Internet",
    priority: "Low",
    status: "Resolved",
    level: "Committee",
    cost: 3500,
    date: "2 days ago",
    student: "Sara Ahmed",
    rollNo: "FA2202",
    roomNo: "A-312",
    history: [
      { step: "Submitted", timestamp: "2 days ago", by: "Sara Ahmed", remark: "Complaint filed" },
      {
        step: "Supervisor Review",
        timestamp: "2 days ago",
        by: "Admin",
        remark: "Reported to IT department",
      },
      {
        step: "Management Approval",
        timestamp: "Yesterday",
        by: "Admin",
        remark: "Replacement router approved",
      },
      {
        step: "Resolved",
        timestamp: "Yesterday",
        by: "IT Support",
        remark: "Replaced with new dual-band AP",
      },
    ],
  },
];

let storeComplaints = [...initialComplaints];
const listeners = new Set();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export const complaintsStore = {
  getComplaints() {
    return [...storeComplaints];
  },

  getComplaintById(id) {
    return storeComplaints.find((c) => c.id === id);
  },

  /**
   * Add a new complaint from student - immediately dispatched to Admin
   */
  addComplaint({
    title,
    description,
    category = "Plumbing",
    priority = "Medium",
    student = "Ayesha Khan",
    rollNo = "FA2200",
    roomNo = "A-204",
  }) {
    const trimmedTitle = (title || "").trim();
    if (!trimmedTitle) {
      throw new Error("Complaint title is required.");
    }
    const trimmedDesc = (description || "").trim();
    if (!trimmedDesc) {
      throw new Error("Please provide a description of the issue.");
    }

    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newComplaint = {
      id: `cmp-${Date.now()}`,
      title: trimmedTitle,
      description: trimmedDesc,
      category,
      priority,
      status: "New", // New complaints always enter the 'New' column on admin Kanban board
      level: "Supervisor", // Chain of Responsibility starts at Supervisor level
      cost: 0,
      date: `Today, ${timestamp}`,
      student,
      rollNo,
      roomNo,
      history: [
        {
          step: "Submitted",
          timestamp: `Today, ${timestamp}`,
          by: student,
          remark: "Complaint lodged via Student Portal and forwarded to Admin.",
        },
      ],
    };

    storeComplaints = [newComplaint, ...storeComplaints];
    emitChange();
    return newComplaint;
  },

  /**
   * Advance complaint through Chain of Responsibility (Supervisor -> Management -> Committee -> Resolved)
   */
  updateComplaintStatus(id, { status, level, cost, remark, by = "Admin Staff" }) {
    const complaint = storeComplaints.find((c) => c.id === id);
    if (!complaint) {
      throw new Error(`Complaint '${id}' not found.`);
    }

    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    if (status) complaint.status = status;
    if (level) complaint.level = level;
    if (cost !== undefined) complaint.cost = Number(cost);

    complaint.history.push({
      step: status || level || "Updated",
      timestamp: `Today, ${timestamp}`,
      by,
      remark: remark || `Status updated to ${status || level} by ${by}.`,
    });

    emitChange();
    return complaint;
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function useComplaintsStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    return complaintsStore.subscribe(() => setTick((t) => t + 1));
  }, []);

  return {
    complaints: complaintsStore.getComplaints(),
    getComplaintById: (id) => complaintsStore.getComplaintById(id),
    addComplaint: (data) => complaintsStore.addComplaint(data),
    updateComplaintStatus: (id, updates) => complaintsStore.updateComplaintStatus(id, updates),
  };
}

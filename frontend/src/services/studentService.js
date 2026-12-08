// Services layer: studentService
import { loadStore } from "./storage";

export const studentService = {
  async getDashboard(studentName = "Ayesha Khan") {
    const store = loadStore();
    const allotment = store.allotment || null;
    const activeComplaints = store.complaints.filter(
      (c) => c.student === studentName && c.status !== "Resolved",
    ).length;
    const dueBills = store.bills.filter((b) => b.status === "Due" || b.status === "Overdue");
    const billDueAmount = dueBills.reduce((acc, b) => acc + (b.total || 0), 0);
    const unreadNotices = store.notifications.filter((n) => !n.read).length;

    const latestComplaint = store.complaints.find((c) => c.student === studentName) || {
      title: "No active complaints",
      level: "None",
    };

    return {
      room: allotment?.roomNumber || store.room?.number || "—",
      bed: allotment?.bedNo ? `Bed ${String(allotment.bedNo).padStart(2, "0")}` : "—",
      roomType: allotment?.roomType || store.room?.type || "Triple",
      floor: allotment?.floor || "2nd Floor",
      bedNo: allotment?.bedNo || 2,
      allottedDate: allotment?.allottedDate || "—",
      expiryDate: allotment?.expiryDate || "—",
      allotmentStatus: allotment?.status || null,
      roommates:
        allotment?.roommates?.map((r) => r[0]) || store.room?.roommates?.map((r) => r[0]) || [],
      roommatesFull: allotment?.roommates || store.room?.roommates || [],
      bill: {
        amount: billDueAmount,
        dueIn: 6,
        status: dueBills.length ? dueBills[0].status : "Paid",
      },
      complaints: activeComplaints,
      notices: unreadNotices,
      complaint: {
        title: latestComplaint.title,
        stage: `${latestComplaint.level || "Supervisor"} review`,
      },
      noticesList: store.notifications.slice(0, 3).map((n) => n.title),
    };
  },

  async getAllotment() {
    const store = loadStore();
    return store.allotment || null;
  },
};

import apiClient from "../lib/apiClient";
import { loadStore, saveStore } from "./storage";

export function hasBackendToken() {
  return Boolean(localStorage.getItem("hostelops-access-token"));
}

let inFlightSync = null;
let lastSyncTimestamp = 0;
const SYNC_COOLDOWN_MS = 15000;

/**
 * Pulls live MongoDB collections from the Express API and hydrates the
 * reactive frontend store so all screens reflect real database state.
 */
export async function syncFromBackend(roleHint, force = false) {
  if (!hasBackendToken()) return null;

  if (inFlightSync) return inFlightSync;

  const now = Date.now();
  if (!force && now - lastSyncTimestamp < SYNC_COOLDOWN_MS) {
    return loadStore();
  }

  inFlightSync = (async () => {
    const user = (() => {
      try {
        return JSON.parse(localStorage.getItem("hostelops-user") || "null");
      } catch {
        return null;
      }
    })();

    const role = (roleHint || user?.role || "student").toLowerCase();
    const store = loadStore();

    try {
      const requests = [
        apiClient.get("/hostel/rooms").catch(() => null),
        apiClient.get("/hostel/room-requests").catch(() => null),
        apiClient.get("/billing").catch(() => null),
        apiClient.get("/payments").catch(() => null),
        apiClient.get("/complaints").catch(() => null),
        apiClient.get("/notices").catch(() => null),
        apiClient.get("/notices/notifications").catch(() => null),
        role === "admin" ? apiClient.get("/settings").catch(() => null) : Promise.resolve(null),
        role === "student" ? apiClient.get("/hostel/my-room").catch(() => null) : Promise.resolve(null),
        role === "admin" ? apiClient.get("/hostel/students").catch(() => null) : Promise.resolve(null),
        role === "admin" ? apiClient.get("/audit").catch(() => null) : Promise.resolve(null),
      ];

      const [
        roomsRes,
        reqRes,
        billsRes,
        paymentsRes,
        complaintsRes,
        noticesRes,
        notifRes,
        settingsRes,
        myRoomRes,
        studentsRes,
        auditRes,
      ] = await Promise.all(requests);

      if (Array.isArray(roomsRes?.data?.data)) {
        store.rooms = roomsRes.data.data.map((r) => ({
          id: r._id,
          no: r.roomNo,
          floor: r.floorName,
          type: r.type,
          rent: r.rent,
          beds: r.capacity,
          occupied: r.occupiedBeds,
          status: r.status,
          facilities: r.facilities || [],
          bedSlots: r.beds || [],
        }));
      }

      if (Array.isArray(reqRes?.data?.data)) {
        store.roomRequests = reqRes.data.data.map((r) => ({
          id: r._id,
          studentId: r.studentId,
          studentName: r.studentName,
          roomType: r.roomTypePref,
          type: r.roomTypePref,
          floor: r.floorPref,
          floorPref: r.floorPref,
          notes: r.remarks,
          remarks: r.remarks,
          status: r.status,
          date: new Date(r.createdAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        }));
      }

      if (Array.isArray(billsRes?.data?.data)) {
        store.bills = billsRes.data.data.map((b) => ({
          id: b._id,
          studentId: b.studentId,
          studentName: b.studentName,
          month: b.month,
          items: b.items || [],
          total: b.totalAmount,
          dueDate: new Date(b.dueDate).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          status: b.status,
          revisions: b.revisions || [],
        }));
      }

      if (Array.isArray(paymentsRes?.data?.data)) {
        store.payments = paymentsRes.data.data.map((p) => ({
          id: p._id,
          billId: p.billId,
          studentName: p.studentName,
          date: new Date(p.paidAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          method: p.method,
          amount: p.amount,
          status: p.status === "Completed" ? "Paid" : p.status,
          reference: p.receiptNo,
        }));
      }

      if (Array.isArray(complaintsRes?.data?.data)) {
        store.complaints = complaintsRes.data.data.map((c) => ({
          id: c._id,
          studentId: c.studentId,
          studentName: c.studentName,
          room: c.roomNo,
          category: c.category,
          priority: c.priority,
          title: c.title,
          description: c.description,
          cost: c.estimatedCost,
          approvalLevel: c.approvalLevel,
          approvalRef: c.approvalRef,
          status: c.status,
          history: c.history || [],
        }));
      }

      if (Array.isArray(noticesRes?.data?.data)) {
        store.notices = noticesRes.data.data.map((n) => ({
          id: n._id,
          title: n.title,
          tag: n.category || "Info",
          audience: n.audience || "All",
          targetIds: n.targetIds || [],
          targetFloor: n.targetFloor || "",
          target: n.targetLabel || n.targetFloor || n.audience || "All Residents",
          content: n.body,
          status: "Published",
          date: new Date(n.createdAt).toISOString().split("T")[0],
        }));
      }

      if (Array.isArray(notifRes?.data?.data)) {
        store.notifications = notifRes.data.data.map((n) => ({
          id: n._id,
          title: n.title,
          message: n.message,
          category: "Notices",
          read: n.read,
          date: new Date(n.createdAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
          }),
        }));
      }

      if (settingsRes?.data?.data) {
        const s = settingsRes.data.data;
        store.settings = {
          ...(store.settings || {}),
          hostelName: s.hostelName,
          dueDay: s.dueDay,
          feePercent: s.lateFeePercent,
          graceDays: s.graceDays,
          roomRates: s.feeRates || store.settings?.roomRates,
          adminName: s.adminProfile?.name,
          adminEmail: s.adminProfile?.email,
        };
      }

      if (role === "student" && myRoomRes?.data) {
        const rm = myRoomRes.data.data;
        if (rm) {
          store.room = {
            number: rm.number,
            floor: rm.floor,
            type: rm.type,
            rent: rm.rent,
            bed: rm.bedNo,
            status: rm.status,
            facilities: rm.facilities || [],
            roommates: rm.roommates || [],
          };
        } else {
          store.room = {
            number: "Not Allotted",
            floor: "Pending Allotment",
            type: user?.roomTypePref || "—",
            rent: 0,
            bed: "—",
            status: "Pending",
            facilities: [],
            roommates: [],
          };
        }
      }

      if (Array.isArray(studentsRes?.data?.data)) {
        store.students = studentsRes.data.data.map((st) => ({
          id: st._id,
          name: st.name,
          email: st.email,
          rollNo: st.rollNo || "—",
          department: st.department || "—",
          phone: st.phone || "—",
          room: st.roomId?.roomNo || "Unassigned",
          bed: st.bedNo || "—",
          status: st.status || "Active",
        }));
      }

      if (Array.isArray(auditRes?.data?.data)) {
        store.auditLogs = auditRes.data.data.map((a) => ({
          id: a._id,
          text: `${a.action} (${a.entity})`,
          by: a.actorName || "Admin",
          timestamp: new Date(a.createdAt).toLocaleString(),
        }));
      }

      saveStore(store);
      return store;
    } catch {
      return null;
    }
  })().finally(() => {
    inFlightSync = null;
    lastSyncTimestamp = Date.now();
  });

  return inFlightSync;
}

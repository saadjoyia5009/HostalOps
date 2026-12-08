// Services layer: reactive stores and hooks
import { useState, useEffect, useCallback } from "react";
import {
  studentService,
  roomService,
  calculateStats,
  allotmentService,
  billingService,
  paymentService,
  complaintService,
  messService,
  notificationService,
  noticeService,
  profileService,
  settingsService,
  studentsService,
  reportService,
  auditService,
  storageEmitter,
} from "../services";
import { calculateBillingStats, calculateBillingSummary } from "../services/billingService";

export function useStudent(studentName = "Ayesha Khan") {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const res = await studentService.getDashboard(studentName);
      setData(res);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [studentName]);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return { data, loading, error, actions: { refresh: fetch } };
}

export function useRooms() {
  const [rooms, setRooms] = useState([]);
  const [floors, setFloors] = useState([]);
  const [floorConfigurations, setFloorConfigurations] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    vacant: 0,
    booked: 0,
    occupied: 0,
    maintenance: 0,
    occupancyRate: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const [r, configurations] = await Promise.all([
        roomService.getRooms(),
        roomService.getFloorConfigurations(),
      ]);
      setRooms(r);
      setFloorConfigurations(configurations);
      setFloors(configurations.map((floor) => floor.name));
      setStats(calculateStats(r));
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    rooms,
    floors,
    floorConfigurations,
    stats,
    loading,
    error,
    addRoom: async (data) => { const result = await roomService.addRoom(data); await fetch(); return result; },
    updateRoom: async (id, updates) => { const result = await roomService.updateRoom(id, updates); await fetch(); return result; },
    deleteRoom: async (id) => { const result = await roomService.deleteRoom(id); await fetch(); return result; },
    transitionRoomState: async (id, action) => { const result = await roomService.transitionRoomState(id, action); await fetch(); return result; },
    addFloor: async (data) => { const result = await roomService.addFloor(data); await fetch(); return result; },
    updateFloor: async (id, data) => { const result = await roomService.updateFloor(id, data); await fetch(); return result; },
    renameFloor: async (oldName, newName) => { const result = await roomService.renameFloor(oldName, newName); await fetch(); return result; },
    deleteFloor: async (id) => { const result = await roomService.deleteFloor(id); await fetch(); return result; },
    getRoomById: (id) => roomService.getRoomById(id),
    actions: {
      getRoomById: (id) => roomService.getRoomById(id),
      addRoom: (data) => roomService.addRoom(data),
      updateRoom: (id, updates) => roomService.updateRoom(id, updates),
      deleteRoom: (id) => roomService.deleteRoom(id),
      transitionRoomState: (id, action) => roomService.transitionRoomState(id, action),
      addFloor: (data) => roomService.addFloor(data),
      updateFloor: (id, data) => roomService.updateFloor(id, data),
      renameFloor: (oldName, newName) => roomService.renameFloor(oldName, newName),
      deleteFloor: (id) => roomService.deleteFloor(id),
      refresh: fetch,
    },
  };
}

export function useAllotments() {
  const [data, setData] = useState({
    allotment: null,
    rooms: [],
    students: [],
    history: [],
    canUndo: false,
    canRedo: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const res = await allotmentService.getAllotmentData();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    allotments: data,
    loading,
    error,
    actions: {
      allotStudent: (params) => allotmentService.allotStudent(params),
      undo: () => allotmentService.undo(),
      redo: () => allotmentService.redo(),
      refresh: fetch,
    },
  };
}

export function useBills() {
  const [data, setData] = useState([]);
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ due: 0, paid: 0, overdue: 0 });
  const [stats, setStats] = useState(() => calculateBillingStats([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const list = await billingService.getBills();
      setData(list);
      setSummary(calculateBillingSummary(list));
      setItems(list.flatMap((b) => b.items || []));
      setStats(calculateBillingStats(list));
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    bills: data,
    items,
    summary,
    stats,
    loading,
    error,
    getBillById: (id) => billingService.getBillById(id),
    adjustBill: (id, payload) => billingService.adjustBill(id, payload),
    updateBillStatus: (id, status) => billingService.updateBillStatus(id, status),
    rollbackBill: (id, revisionId) => billingService.rollbackBill(id, revisionId),
    generateBatchBills: (payload) => billingService.generateBatchBills(payload),
    actions: {
      getBillById: (id) => billingService.getBillById(id),
      adjustBill: (id, payload) => billingService.adjustBill(id, payload),
      updateBillStatus: (id, status) => billingService.updateBillStatus(id, status),
      rollbackBill: (id, revisionId) => billingService.rollbackBill(id, revisionId),
      generateBatchBills: (payload) => billingService.generateBatchBills(payload),
      refresh: fetch,
    },
  };
}

export function useStudents() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const list = await studentsService.getStudents();
      setData(list);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    students: data,
    loading,
    error,
    actions: {
      getStudentById: (id) => studentsService.getStudentById(id),
      addStudent: async (studentData) => {
        const created = await studentsService.addStudent(studentData);
        storageEmitter.emit();
        return created;
      },
      deleteStudent: async (id) => {
        const result = await studentsService.deleteStudent(id);
        setData((prev) => prev.filter((s) => s.id !== id));
        storageEmitter.emit();
        return result;
      },
      refresh: fetch,
    },
  };
}

export function useNotices() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const list = await noticeService.getNotices();
      setData(list);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    notices: data,
    loading,
    error,
    actions: {
      createNotice: (payload) => noticeService.createNotice(payload),
      updateNotice: (id, updates) => noticeService.updateNotice(id, updates),
      deleteNotice: (id) => noticeService.deleteNotice(id),
      refresh: fetch,
    },
  };
}

export function useSettings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const res = await settingsService.getSettings();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    settings: data,
    loading,
    error,
    actions: {
      updateSettings: (updates) => settingsService.updateSettings(updates),
      refresh: fetch,
    },
  };
}

export function useReports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const res = await reportService.getReports();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    reports: data,
    loading,
    error,
    actions: {
      refresh: fetch,
    },
  };
}

export function useRoomRequests() {
  const [data, setData] = useState([]);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const [requests, currentRoom] = await Promise.all([
        roomService.getRoomRequests(),
        roomService.getMyRoom(),
      ]);
      setData(requests);
      setRoom(currentRoom);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    room,
    loading,
    error,
    actions: {
      createRoomRequest: (payload) => roomService.createRoomRequest(payload),
      updateRoomRequestStatus: (id, status, assigned) =>
        roomService.updateRoomRequestStatus(id, status, assigned),
      refresh: fetch,
    },
  };
}

export function useRoomOffers() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const offers = await roomService.getRoomOffers();
      setData(offers);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    offers: data,
    loading,
    error,
    actions: {
      createRoomOffer: async (payload) => {
        const res = await roomService.createRoomOffer(payload);
        storageEmitter.emit();
        return res;
      },
      acceptRoomOffer: async (offerId) => {
        const res = await roomService.acceptRoomOffer(offerId);
        storageEmitter.emit();
        return res;
      },
      rejectRoomOffer: async (offerId) => {
        const res = await roomService.rejectRoomOffer(offerId);
        storageEmitter.emit();
        return res;
      },
      refresh: fetch,
    },
  };
}

export function useComplaints() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const list = await complaintService.getComplaints();
      setData(list);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    loading,
    error,
    actions: {
      createComplaint: (payload) => complaintService.createComplaint(payload),
      updateComplaintStatus: (id, payload) => complaintService.updateComplaintStatus(id, payload),
      addComplaintRating: (id, rating) => complaintService.addComplaintRating(id, rating),
      getComplaintById: (id) => complaintService.getComplaintById(id),
      refresh: fetch,
    },
  };
}

export function usePayments() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const list = await paymentService.getPayments();
      setData(list);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    loading,
    error,
    actions: {
      payBill: (payload) => paymentService.payBill(payload),
      refresh: fetch,
    },
  };
}

export function useMess() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const res = await messService.getMessData();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    loading,
    error,
    actions: {
      setMealPlan: (plan) => messService.setMealPlan(plan),
      toggleMealOptOut: (day, optOut) => messService.toggleMealOptOut(day, optOut),
      toggleMeal: (day, mealType, active) => messService.toggleMeal(day, mealType, active),
      requestGuestMeal: async (payload) => {
        const result = await messService.requestGuestMeal(payload);
        await fetch();
        return result;
      },
      updateGuestMealStatus: async (id, status) => {
        const result = await messService.updateGuestMealStatus(id, status);
        await fetch();
        return result;
      },
      updateMeal: (day, mealType, details) => messService.updateMeal(day, mealType, details),
      updateRates: (rates) => messService.updateRates(rates),
      updatePlan: async (slug, updates) => {
        const result = await messService.updatePlan(slug, updates);
        await fetch();
        return result;
      },
      updatePlanDay: async (slug, day, meals) => {
        const result = await messService.updatePlanDay(slug, day, meals);
        await fetch();
        return result;
      },
      cloneLastMonthMenu: (customMenu) => messService.cloneLastMonthMenu(customMenu),
      refresh: fetch,
    },
  };
}

export function useNotifications() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const list = await notificationService.getNotifications();
      setData(list);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  const unreadCount = data.filter((n) => !n.read).length;

  return {
    data,
    unreadCount,
    loading,
    error,
    actions: {
      markNotificationRead: (id) => notificationService.markNotificationRead(id),
      markAllNotificationsRead: () => notificationService.markAllNotificationsRead(),
      refresh: fetch,
    },
  };
}

export function useProfile() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const res = await profileService.getProfile();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    loading,
    error,
    actions: {
      updateProfile: (updates) => profileService.updateProfile(updates),
      changePassword: (oldP, newP) => profileService.changePassword(oldP, newP),
      refresh: fetch,
    },
  };
}

export function useAudit() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const res = await auditService.getAuditLogs();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    return storageEmitter.subscribe(fetch);
  }, [fetch]);

  return {
    data,
    loading,
    error,
    actions: {
      addLog: (text, by) => auditService.addLog(text, by),
      refresh: fetch,
    },
  };
}

// Services layer: API client stub for future backend integration
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

export const apiServices = {
  student: {
    getDashboard: () => api.get("/student/dashboard").then((r) => r.data),
  },
  room: {
    getMyRoom: () => api.get("/student/room").then((r) => r.data),
    getRoomRequests: () => api.get("/rooms/requests").then((r) => r.data),
    createRoomRequest: (data) => api.post("/rooms/requests", data).then((r) => r.data),
    updateRoomRequestStatus: (id, status, assignedRoom) =>
      api.patch(`/rooms/requests/${id}`, { status, assignedRoom }).then((r) => r.data),
  },
  billing: {
    getBills: () => api.get("/bills").then((r) => r.data),
    getBillById: (id) => api.get(`/bills/${id}`).then((r) => r.data),
    getSummary: () => api.get("/bills/summary").then((r) => r.data),
  },
  payment: {
    getPayments: () => api.get("/payments").then((r) => r.data),
    payBill: (data) => api.post("/payments", data).then((r) => r.data),
  },
  complaint: {
    getComplaints: () => api.get("/complaints").then((r) => r.data),
    getComplaintById: (id) => api.get(`/complaints/${id}`).then((r) => r.data),
    createComplaint: (data) => api.post("/complaints", data).then((r) => r.data),
    updateComplaintStatus: (id, data) => api.patch(`/complaints/${id}`, data).then((r) => r.data),
    addComplaintRating: (id, rating) =>
      api.post(`/complaints/${id}/rating`, { rating }).then((r) => r.data),
  },
  notification: {
    getNotifications: () => api.get("/notifications").then((r) => r.data),
    markNotificationRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
    markAllNotificationsRead: () => api.post("/notifications/read-all").then((r) => r.data),
  },
  profile: {
    getProfile: () => api.get("/profile").then((r) => r.data),
    updateProfile: (data) => api.put("/profile", data).then((r) => r.data),
    changePassword: (data) => api.post("/profile/change-password", data).then((r) => r.data),
  },
  audit: {
    getAuditLogs: () => api.get("/audit-logs").then((r) => r.data),
    addLog: (text, by) => api.post("/audit-logs", { text, by }).then((r) => r.data),
  },
};

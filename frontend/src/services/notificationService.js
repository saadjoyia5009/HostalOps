// Services layer: notificationService
import apiClient from "../lib/apiClient";
import { hasBackendToken } from "./apiSync";
import { storageEmitter } from "./storage";

const unwrap = (res) => res.data?.data ?? res.data;

const toNotification = (n) => ({
  id: n._id || n.id,
  noticeId: n.noticeId || null,
  title: n.title,
  message: n.message || "",
  category: n.type === "notice" ? "Notices" : n.type || "Notices",
  read: Boolean(n.read),
  date: n.createdAt
    ? new Date(n.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
    : n.date || "Today",
});

let inFlightNotifications = null;

export const notificationService = {
  async getNotifications(force = false) {
    if (!hasBackendToken()) return [];
    if (force || !inFlightNotifications) {
      inFlightNotifications = apiClient
        .get("/notices/notifications")
        .then((res) => (unwrap(res) || []).map(toNotification))
        .finally(() => {
          setTimeout(() => {
            inFlightNotifications = null;
          }, 300);
        });
    }
    return inFlightNotifications;
  },

  async markNotificationRead(id) {
    inFlightNotifications = null;
    await apiClient.patch(`/notices/notifications/${id}/read`);
    storageEmitter.emit();
    return this.getNotifications(true);
  },

  async markAllNotificationsRead() {
    inFlightNotifications = null;
    await apiClient.patch("/notices/notifications/read-all");
    storageEmitter.emit();
    return this.getNotifications(true);
  },
};

// Services layer: auditService
import { loadStore, saveStore } from "./storage";
import apiClient from "../lib/apiClient";

export const auditService = {
  async getAuditLogs() {
    try {
      const res = await apiClient.get("/audit");
      return (res.data?.data ?? []).map((a) => ({
        id: a._id,
        text: `${a.action || "Action"} (${a.entity || "System"})`,
        by: a.actorName || "Admin",
        timestamp: new Date(a.createdAt).toLocaleString(),
      }));
    } catch {
      const store = loadStore();
      return store.auditLogs || [];
    }
  },

  async addLog(text, by = "Admin") {
    const store = loadStore();
    const entry = {
      id: `log-${Date.now()}`,
      text,
      by,
      timestamp: "Just now",
    };
    store.auditLogs = [entry, ...(store.auditLogs || [])];
    saveStore(store);
    return entry;
  },
};

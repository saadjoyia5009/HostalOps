// Services layer: noticeService
import apiClient from "../lib/apiClient";
import { hasBackendToken } from "./apiSync";
import { storageEmitter } from "./storage";

const unwrap = (res) => res.data?.data ?? res.data;

const toNotice = (n) => ({
  id: n._id || n.id,
  title: n.title,
  tag: n.category || n.tag || "Info",
  audience: n.audience || "All",
  targetIds: n.targetIds || [],
  targetFloor: n.targetFloor || "",
  target:
    n.targetLabel ||
    n.targetFloor ||
    (n.audience === "All" ? "All Residents" : n.audience || "All Residents"),
  content: n.body ?? n.content ?? "",
  status: "Published",
  date: n.createdAt
    ? new Date(n.createdAt).toISOString().split("T")[0]
    : n.date || new Date().toISOString().split("T")[0],
});

let inFlightNotices = null;

export const noticeService = {
  async getNotices(force = false) {
    if (!hasBackendToken()) return [];
    if (force || !inFlightNotices) {
      inFlightNotices = apiClient
        .get("/notices")
        .then((res) => (unwrap(res) || []).map(toNotice))
        .finally(() => {
          setTimeout(() => {
            inFlightNotices = null;
          }, 300);
        });
    }
    return inFlightNotices;
  },

  async createNotice({
    title,
    tag = "Info",
    audience = "All",
    targetIds = [],
    targetFloor = "",
    target = "All Residents",
    content = "",
    scheduled = null,
  }) {
    inFlightNotices = null;
    const payload = {
      title: title.trim(),
      body: content.trim(),
      category: tag,
      audience,
      targetIds,
      targetFloor,
      targetLabel: target,
      scheduledAt: scheduled || null,
    };
    const created = toNotice(unwrap(await apiClient.post("/notices", payload)));
    storageEmitter.emit();
    return created;
  },

  async updateNotice(id, updates) {
    inFlightNotices = null;
    const payload = {
      ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
      ...(updates.content !== undefined ? { body: updates.content.trim() } : {}),
      ...(updates.tag !== undefined ? { category: updates.tag } : {}),
    };
    const updated = toNotice(unwrap(await apiClient.patch(`/notices/${id}`, payload)));
    storageEmitter.emit();
    return updated;
  },

  async deleteNotice(id) {
    inFlightNotices = null;
    await apiClient.delete(`/notices/${id}`);
    storageEmitter.emit();
    return true;
  },
};

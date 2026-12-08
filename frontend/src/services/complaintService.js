// Services layer: complaintService
import apiClient from "../lib/apiClient";
import { storageEmitter } from "./storage";

const toComplaint = (c) => ({
  id: c._id || c.id,
  studentId: c.studentId,
  studentName: c.studentName,
  student: c.studentName,
  room: c.roomNo || "—",
  roomNo: c.roomNo || "—",
  category: c.category,
  priority: c.priority || "Medium",
  title: c.title,
  description: c.description,
  photos: c.photos || [],
  cost: c.estimatedCost ?? c.cost ?? 0,
  status: c.status === "Open" ? "New" : c.status,
  date: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : c.date || "Recent",
  history: (c.history || []).map((h) => ({
    ...h,
    timestamp: h.timestamp ? new Date(h.timestamp).toLocaleString() : "",
  })),
});

export const complaintService = {
  async getComplaints() {
    const res = await apiClient.get("/complaints");
    return (res.data?.data ?? []).map(toComplaint);
  },

  async getComplaintById(id) {
    const res = await apiClient.get(`/complaints/${id}`);
    return res.data?.data ? toComplaint(res.data.data) : null;
  },

  async createComplaint({
    title,
    description,
    category = "Plumbing",
    priority = "Medium",
    roomNo = "",
    photos = [],
  }) {
    const res = await apiClient.post("/complaints", {
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      roomNo,
      photos,
    });
    const created = toComplaint(res.data?.data);
    storageEmitter.emit();
    return created;
  },

  async updateComplaintStatus(id, { status, cost, remark }) {
    const res = await apiClient.patch(`/complaints/${id}`, {
      ...(status !== undefined ? { status } : {}),
      ...(cost !== undefined ? { estimatedCost: Number(cost) } : {}),
      ...(remark !== undefined ? { remark } : {}),
    });
    const updated = toComplaint(res.data?.data);
    storageEmitter.emit();
    return updated;
  },

  async addComplaintRating(_id, rating) {
    return { rating: Number(rating) };
  },
};

// Services layer: settingsService
import apiClient from "../lib/apiClient";
import { storageEmitter } from "./storage";

const unwrap = (response) => response.data?.data ?? response.data;

export const toSettings = (doc) => {
  if (!doc) return null;
  return {
    id: doc._id || doc.id,
    hostelName: doc.hostelName ?? "",
    contactEmail: doc.contactEmail ?? "",
    contactPhone: doc.contactPhone ?? "",
    feePercent: Number(doc.lateFeePercent ?? doc.feePercent ?? 0),
    graceDays: Number(doc.graceDays ?? 0),
    dueDay: Number(doc.dueDay ?? 1),
    roomRates: {
      Single: Number(doc.feeRates?.Single ?? doc.roomRates?.Single ?? 0),
      Double: Number(doc.feeRates?.Double ?? doc.roomRates?.Double ?? 0),
      Triple: Number(doc.feeRates?.Triple ?? doc.roomRates?.Triple ?? 0),
    },
    messRate: Number(doc.messRate ?? 0),
    notifyEmail: Boolean(doc.notifyEmail ?? doc.notificationsEnabled ?? true),
    notifySMS: Boolean(doc.notifySMS ?? false),
    updatedAt: doc.updatedAt,
  };
};

export const settingsService = {
  async getSettings() {
    const res = await apiClient.get("/settings");
    return toSettings(unwrap(res));
  },

  async updateSettings(updates) {
    const payload = {
      ...(updates.hostelName !== undefined ? { hostelName: updates.hostelName } : {}),
      ...(updates.contactEmail !== undefined ? { contactEmail: updates.contactEmail } : {}),
      ...(updates.contactPhone !== undefined ? { contactPhone: updates.contactPhone } : {}),
      ...(updates.dueDay !== undefined ? { dueDay: Number(updates.dueDay) } : {}),
      ...(updates.feePercent !== undefined ? { lateFeePercent: Number(updates.feePercent) } : {}),
      ...(updates.graceDays !== undefined ? { graceDays: Number(updates.graceDays) } : {}),
      ...(updates.roomRates !== undefined
        ? {
            feeRates: {
              Single: Number(updates.roomRates.Single),
              Double: Number(updates.roomRates.Double),
              Triple: Number(updates.roomRates.Triple),
            },
          }
        : {}),
      ...(updates.messRate !== undefined ? { messRate: Number(updates.messRate) } : {}),
      ...(updates.notifyEmail !== undefined ? { notifyEmail: Boolean(updates.notifyEmail) } : {}),
      ...(updates.notifySMS !== undefined ? { notifySMS: Boolean(updates.notifySMS) } : {}),
    };

    const res = await apiClient.put("/settings", payload);
    const saved = toSettings(unwrap(res));
    storageEmitter.emit();
    return saved;
  },
};

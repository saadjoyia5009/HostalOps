import { Schema, model } from 'mongoose'

const settingsSchema = new Schema(
  {
    key: { type: String, default: 'global', unique: true },
    hostelName: { type: String, default: 'HostelOps Residency' },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    feeRates: {
      Single: { type: Number, default: 18000 },
      Double: { type: Number, default: 12000 },
      Triple: { type: Number, default: 8500 },
    },
    messRate: { type: Number, default: 5200 },
    dueDay: { type: Number, default: 10 },
    lateFeePercent: { type: Number, default: 5 },
    graceDays: { type: Number, default: 3 },
    notificationsEnabled: { type: Boolean, default: true },
    notifyEmail: { type: Boolean, default: true },
    notifySMS: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const Settings = model('Settings', settingsSchema)

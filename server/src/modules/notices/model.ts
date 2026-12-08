import { Schema, model } from 'mongoose'

const noticeSchema = new Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    category: { type: String, default: 'General' },
    audience: { type: String, enum: ['All', 'Floor', 'Students'], default: 'All' },
    targetIds: { type: [String], default: [] },
    targetFloor: { type: String, default: '' },
    targetLabel: { type: String, default: 'All Residents' },
    scheduledAt: { type: Date, default: null },
    publishedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
)

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    noticeId: { type: Schema.Types.ObjectId, ref: 'Notice', default: null },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, default: 'notice' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const Notice = model('Notice', noticeSchema)
export const Notification = model('Notification', notificationSchema)

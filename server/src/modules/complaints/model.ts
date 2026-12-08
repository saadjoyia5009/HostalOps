import { Schema, model } from 'mongoose'

const historyEntrySchema = new Schema(
  {
    step: { type: String, required: true },
    remark: { type: String, default: '' },
    by: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
)

const complaintSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', default: null },
    roomNo: { type: String, default: '' },
    category: { type: String, required: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    title: { type: String, required: true },
    description: { type: String, required: true },
    photos: { type: [String], default: [] },
    estimatedCost: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Open', 'New', 'In Review', 'Approved', 'Resolved', 'Rejected'],
      default: 'Open',
    },
    history: { type: [historyEntrySchema], default: [] },
  },
  { timestamps: true },
)

export const Complaint = model('Complaint', complaintSchema)

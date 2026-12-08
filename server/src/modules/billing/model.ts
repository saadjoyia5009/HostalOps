import { Schema, model } from 'mongoose'

const billItemSchema = new Schema(
  {
    name: { type: String, required: true },
    amount: { type: Number, required: true },
    category: { type: String, default: 'Rent' },
  },
  { _id: false },
)

const revisionSchema = new Schema(
  {
    revisionId: { type: String, required: true },
    type: { type: String, required: true },
    reason: { type: String, default: '' },
    adjustedBy: { type: String, default: 'Admin' },
    timestamp: { type: Date, default: Date.now },
    snapshotItems: { type: [billItemSchema], default: [] },
  },
  { _id: false },
)

const billSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    month: { type: String, required: true },
    items: { type: [billItemSchema], default: [] },
    totalAmount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Paid', 'Pending', 'Overdue', 'Archived', 'Cancelled'],
      default: 'Pending',
    },
    archived: { type: Boolean, default: false },
    archivedAt: { type: Date, default: null },
    archivedReason: { type: String, default: '' },
    revisions: { type: [revisionSchema], default: [] },
  },
  { timestamps: true },
)

export const Bill = model('Bill', billSchema)

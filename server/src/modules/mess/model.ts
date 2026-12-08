import { Schema, model } from 'mongoose'

const mealSchema = new Schema(
  {
    dish: { type: String, required: true },
    items: { type: [String], default: [] },
    calories: { type: Number, default: 500 },
    veg: { type: Boolean, default: false },
    photo: { type: String, default: '' },
  },
  { _id: false },
)

const dayMenuSchema = new Schema(
  {
    day: { type: String, required: true },
    breakfast: mealSchema,
    lunch: mealSchema,
    dinner: mealSchema,
  },
  { _id: false },
)

const messMenuSchema = new Schema(
  {
    cycle: { type: String, required: true, unique: true },
    days: { type: [dayMenuSchema], default: [] },
    rates: {
      breakfast: { type: Number, default: 180 },
      lunch: { type: Number, default: 280 },
      dinner: { type: Number, default: 300 },
      monthlyFlat: { type: Number, default: 12000 },
    },
    clonedFrom: { type: String, default: null },
  },
  { timestamps: true },
)

export const MessMenu = model('MessMenu', messMenuSchema)

const messPlanSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    monthlyFee: { type: Number, required: true, min: 0 },
    days: { type: [dayMenuSchema], default: [] },
  },
  { timestamps: true },
)

export const MessPlan = model('MessPlan', messPlanSchema)

const messSubscriptionSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planId: { type: Schema.Types.ObjectId, ref: 'MessPlan', default: null },
    planName: { type: String, required: true, trim: true },
    monthlyFee: { type: Number, required: true, enum: [5200, 6000, 7000] },
    status: { type: String, enum: ['Active', 'Paused', 'Cancelled'], default: 'Active', index: true },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

messSubscriptionSchema.index({ studentId: 1, status: 1 })

export const MessSubscription = model('MessSubscription', messSubscriptionSchema)

const guestMealRequestSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mealDate: { type: Date, required: true, index: true },
    meal: { type: String, enum: ['Breakfast', 'Lunch', 'Dinner'], required: true },
    guestCount: { type: Number, required: true, min: 1, max: 20 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending', index: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    billedInvoiceId: { type: Schema.Types.ObjectId, ref: 'Bill', default: null, index: true },
    billedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

guestMealRequestSchema.index({ studentId: 1, mealDate: 1, meal: 1, status: 1 })
guestMealRequestSchema.index({ studentId: 1, status: 1, billedInvoiceId: 1, mealDate: 1 })

export const GuestMealRequest = model('GuestMealRequest', guestMealRequestSchema)

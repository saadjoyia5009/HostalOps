import { Schema, model } from 'mongoose'

export type Role = 'student' | 'admin'

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    phone: String,
    jazzCashNumber: { type: String, default: '' },
    easypaisaNumber: { type: String, default: '' },
    rollNo: String,
    department: String,
    gender: String,
    roomTypePref: String,
    billingCategory: { type: String, enum: ['Room Only', 'Room + Mess'], default: 'Room Only' },
    messPlanId: { type: Schema.Types.ObjectId, ref: 'MessPlan', default: null },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', default: null },
    bedNo: String,
    guardianName: String,
    guardianPhone: String,
    address: String,
    avatar: String,
    status: { type: String, enum: ['Pending', 'Active', 'Rejected', 'Inactive'], default: 'Active' },
  },
  { timestamps: true },
)

export const User = model('User', userSchema)

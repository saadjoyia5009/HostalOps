import { Schema, model } from 'mongoose'

const floorSchema = new Schema(
  {
    floorNumber: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    wing: { type: String, default: 'Main Wing' },
    capacity: { type: Number, default: 20 },
    roomCapacity: { type: Number, required: true, min: 1, default: 20 },
  },
  { timestamps: true },
)

const bedSubSchema = new Schema(
  {
    bedNo: { type: String, required: true },
    isVacant: { type: Boolean, default: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { _id: false },
)

const roomSchema = new Schema(
  {
    roomNo: { type: String, required: true, unique: true, trim: true },
    floorId: { type: Schema.Types.ObjectId, ref: 'Floor', required: true },
    floorName: { type: String, required: true },
    type: { type: String, enum: ['Single', 'Double', 'Triple'], required: true },
    rent: { type: Number, required: true },
    capacity: { type: Number, required: true },
    occupiedBeds: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Vacant', 'Booked', 'Occupied', 'Maintenance'],
      default: 'Vacant',
    },
    facilities: { type: [String], default: [] },
    beds: { type: [bedSubSchema], default: [] },
  },
  { timestamps: true },
)

const roomRequestSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    roomTypePref: { type: String, enum: ['Single', 'Double', 'Triple'], required: true },
    floorPref: { type: String, default: 'Any' },
    billingCategory: { type: String, enum: ['Room Only', 'Room + Mess'], default: 'Room Only' },
    messPlanId: { type: Schema.Types.ObjectId, ref: 'MessPlan', default: null },
    remarks: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'], default: 'Pending' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

const allotmentSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true },
    roomNo: { type: String, required: true },
    bedNo: { type: String, required: true },
    status: { type: String, enum: ['Active', 'Transferred', 'Cancelled'], default: 'Active' },
    allottedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    allottedAt: { type: Date, default: Date.now },
    vacatedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

const roomOfferSchema = new Schema(
  {
    requestId: { type: Schema.Types.ObjectId, ref: 'RoomRequest', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true },
    roomNo: { type: String, required: true },
    floorName: { type: String, required: true },
    roomType: { type: String, enum: ['Single', 'Double', 'Triple'], required: true },
    bedNo: { type: String, required: true },
    requestedRoomType: { type: String, default: '' },
    requestedFloor: { type: String, default: '' },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Expired', 'Cancelled'],
      default: 'Pending',
    },
    offeredBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    expiresAt: { type: Date, required: true },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

export const Floor = model('Floor', floorSchema)
export const Room = model('Room', roomSchema)
export const RoomRequest = model('RoomRequest', roomRequestSchema)
export const Allotment = model('Allotment', allotmentSchema)
export const RoomOffer = model('RoomOffer', roomOfferSchema)

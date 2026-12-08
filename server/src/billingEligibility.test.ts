import request from 'supertest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { app } from './app'
import { connectDatabase } from './config/database'
import { env } from './config/env'
import { User } from './modules/auth/model'
import { Allotment, Floor, Room } from './modules/hostel/model'
import { GuestMealRequest, MessSubscription } from './modules/mess/model'
import { Bill } from './modules/billing/model'

describe('Billing eligibility', () => {
  const suffix = Date.now().toString()
  const adminEmail = `billing.admin.${suffix}@hostelops.test`
  const roomOnlyEmail = `billing.room-only.${suffix}@hostelops.test`
  const messEmail = `billing.mess.${suffix}@hostelops.test`
  const pendingEmail = `billing.pending.${suffix}@hostelops.test`
  let adminToken = ''
  let roomOnlyId = ''
  let messId = ''
  let floorId = ''
  let ownsFloor = false
  let roomId = ''

  beforeAll(async () => {
    await connectDatabase()
    const [admin, roomOnly, mess, pending] = await User.create([
      { name: 'Billing Admin', email: adminEmail, passwordHash: 'hash', role: 'admin', status: 'Active' },
      { name: 'Room Only Student', email: roomOnlyEmail, passwordHash: 'hash', role: 'student', status: 'Active', rollNo: 'RO-1' },
      { name: 'Mess Student', email: messEmail, passwordHash: 'hash', role: 'student', status: 'Active', rollNo: 'ME-1' },
      { name: 'Pending Student', email: pendingEmail, passwordHash: 'hash', role: 'student', status: 'Pending', rollNo: 'PE-1' },
    ])
    roomOnlyId = roomOnly._id.toString()
    messId = mess._id.toString()
    adminToken = jwt.sign({ role: 'admin' }, env.accessSecret, { subject: admin._id.toString(), expiresIn: '1h' })
    let floor = await Floor.findOne({ floorNumber: 2 })
    if (!floor) {
      floor = await Floor.create({ name: 'Second Floor', floorNumber: 2, roomCapacity: 1 })
      ownsFloor = true
    }
    floorId = floor._id.toString()
    const room = await Room.create({
      roomNo: `BILL-${suffix}`,
      floorId: floor._id,
      floorName: floor.name,
      type: 'Triple',
      rent: 1,
      capacity: 3,
      beds: [],
    })
    roomId = room._id.toString()
    await Allotment.create([
      { studentId: roomOnly._id, roomId: room._id, roomNo: room.roomNo, bedNo: 'A', status: 'Active' },
      { studentId: mess._id, roomId: room._id, roomNo: room.roomNo, bedNo: 'B', status: 'Active' },
    ])
    await MessSubscription.create({
      studentId: mess._id,
      planName: 'Standard Monthly Mess',
      monthlyFee: 6000,
      status: 'Active',
    })
    await GuestMealRequest.create([
      { studentId: mess._id, mealDate: new Date('2026-11-12'), meal: 'Dinner', guestCount: 2, unitPrice: 300, totalAmount: 600, status: 'Approved' },
      { studentId: mess._id, mealDate: new Date('2026-11-14'), meal: 'Lunch', guestCount: 1, unitPrice: 280, totalAmount: 280, status: 'Pending' },
      { studentId: mess._id, mealDate: new Date('2026-11-15'), meal: 'Breakfast', guestCount: 1, unitPrice: 180, totalAmount: 180, status: 'Rejected' },
    ])
  })

  afterAll(async () => {
    await Bill.deleteMany({ studentName: { $in: ['Room Only Student', 'Mess Student'] } })
    await GuestMealRequest.deleteMany({ studentId: { $in: [roomOnlyId, messId] } })
    await MessSubscription.deleteMany({ studentId: { $in: [roomOnlyId, messId] } })
    await Allotment.deleteMany({ roomId })
    await Room.deleteOne({ _id: roomId })
    if (ownsFloor) await Floor.deleteOne({ _id: floorId })
    await User.deleteMany({ email: { $in: [adminEmail, roomOnlyEmail, messEmail, pendingEmail] } })
    await mongoose.disconnect()
  })

  it('returns only database-eligible students for each category', async () => {
    const roomOnly = await request(app)
      .get('/api/billing/eligible-students?category=room-only&month=2026-12')
      .set('Authorization', `Bearer ${adminToken}`)
    expect(roomOnly.status).toBe(200)
    expect(roomOnly.body.data.map((student: any) => student._id)).toContain(roomOnlyId)
    expect(roomOnly.body.data.map((student: any) => student._id)).not.toContain(messId)

    const roomAndMess = await request(app)
      .get('/api/billing/eligible-students?category=room-and-mess&month=2026-11')
      .set('Authorization', `Bearer ${adminToken}`)
    expect(roomAndMess.status).toBe(200)
    expect(roomAndMess.body.data.map((student: any) => student._id)).toContain(messId)
    expect(roomAndMess.body.data.map((student: any) => student._id)).not.toContain(roomOnlyId)
    expect(roomAndMess.body.data.find((student: any) => student._id === messId)).toMatchObject({
      roomRent: 3000,
      messPlanName: 'Standard Monthly Mess',
      messMonthlyFee: 6000,
      guestMealTotal: 600,
    })
  })

  it('generates bills only for selected eligible students', async () => {
    const generated = await request(app)
      .post('/api/billing/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        month: '2026-11',
        billingCategory: 'room-and-mess',
        studentIds: [messId],
      })
    expect(generated.status).toBe(201)
    expect(generated.body.data).toHaveLength(1)
    expect(generated.body.data[0].studentId).toBe(messId)
    expect(generated.body.data[0].items).toEqual([
      expect.objectContaining({ name: 'Room Rent', amount: 3000, category: 'Rent' }),
      expect.objectContaining({ name: 'Standard Monthly Mess', amount: 6000, category: 'Mess' }),
      expect.objectContaining({ name: 'Guest Meal · Dinner · 2026-11-12', amount: 600, category: 'Guest Meal' }),
    ])
    expect(generated.body.data[0].totalAmount).toBe(9600)
    const billedGuestMeal = await GuestMealRequest.findOne({ studentId: messId, meal: 'Dinner' }).lean()
    expect(billedGuestMeal?.billedInvoiceId?.toString()).toBe(generated.body.data[0]._id)

    const roomOnlyGenerated = await request(app)
      .post('/api/billing/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ month: '2026-12', billingCategory: 'room-only', studentIds: [roomOnlyId] })
    expect(roomOnlyGenerated.status).toBe(201)
    expect(roomOnlyGenerated.body.data[0].items).toEqual([
      expect.objectContaining({ name: 'Room Rent', amount: 3000, category: 'Rent' }),
    ])
    expect(roomOnlyGenerated.body.data[0].totalAmount).toBe(3000)

    const invalid = await request(app)
      .post('/api/billing/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ month: '2026-11', billingCategory: 'room-and-mess', studentIds: [roomOnlyId] })
    expect(invalid.status).toBe(400)

    const duplicate = await request(app)
      .post('/api/billing/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ month: '2026-11', billingCategory: 'room-and-mess', studentIds: [messId] })
    expect(duplicate.status).toBe(409)
  })
})

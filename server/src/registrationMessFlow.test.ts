import request from 'supertest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { app } from './app'
import { connectDatabase } from './config/database'
import { env } from './config/env'
import { User } from './modules/auth/model'
import { Floor, Room, RoomRequest, Allotment } from './modules/hostel/model'
import { MessPlan, MessSubscription } from './modules/mess/model'
import { Bill } from './modules/billing/model'
import { Payment } from './modules/payments/model'

describe('Registration mess selection and allocation', () => {
  const suffix = Date.now().toString()
  const adminEmail = `registration.admin.${suffix}@hostelops.test`
  const messEmail = `registration.mess.${suffix}@hostelops.test`
  const roomOnlyEmail = `registration.room-only.${suffix}@hostelops.test`
  let adminToken = ''
  let floorId = ''
  let roomId = ''
  let messStudentId = ''
  let roomOnlyStudentId = ''

  beforeAll(async () => {
    await connectDatabase()
    const admin = await User.create({ name: 'Registration Admin', email: adminEmail, passwordHash: 'hash', role: 'admin', status: 'Active' })
    adminToken = jwt.sign({ role: 'admin' }, env.accessSecret, { subject: admin._id.toString(), expiresIn: '1h' })
    const plans = await request(app).get('/api/mess/plans')
    const standard = plans.body.data.find((plan: any) => plan.slug === 'standard')
    const floor = await Floor.create({ name: `Registration ${suffix}`, floorNumber: Number(`8${suffix.slice(-5)}`), roomCapacity: 1 })
    floorId = floor._id.toString()
    const room = await Room.create({ roomNo: `REG-${suffix}`, floorId: floor._id, floorName: floor.name, type: 'Double', rent: 4500, capacity: 2, beds: [{ bedNo: 'A', isVacant: true }, { bedNo: 'B', isVacant: true }] })
    roomId = room._id.toString()

    const messRegistration = await request(app).post('/api/auth/register').send({
      name: 'Room Mess Student', email: messEmail, password: 'Password123!', phone: '03000000000', rollNo: `RM-${suffix}`,
      department: 'Computer Science', gender: 'Female', roomType: 'Double', floorPref: 'Ground Floor',
      billingCategory: 'Room + Mess', messPlanId: standard._id,
    })
    expect(messRegistration.status).toBe(201)
    messStudentId = messRegistration.body.user.id

    const roomOnlyRegistration = await request(app).post('/api/auth/register').send({
      name: 'Room Only Student', email: roomOnlyEmail, password: 'Password123!', phone: '03000000001', rollNo: `RO-${suffix}`,
      department: 'Computer Science', gender: 'Male', roomType: 'Double', floorPref: 'Ground Floor',
      billingCategory: 'Room Only',
    })
    expect(roomOnlyRegistration.status).toBe(201)
    roomOnlyStudentId = roomOnlyRegistration.body.user.id
  })

  afterAll(async () => {
    await Payment.deleteMany({ studentId: { $in: [messStudentId, roomOnlyStudentId] } })
    await Bill.deleteMany({ studentId: { $in: [messStudentId, roomOnlyStudentId] } })
    await MessSubscription.deleteMany({ studentId: { $in: [messStudentId, roomOnlyStudentId] } })
    await Allotment.deleteMany({ roomId })
    await RoomRequest.deleteMany({ studentId: { $in: [messStudentId, roomOnlyStudentId] } })
    await Room.deleteOne({ _id: roomId })
    await Floor.deleteOne({ _id: floorId })
    await User.deleteMany({ email: { $in: [adminEmail, messEmail, roomOnlyEmail] } })
    await mongoose.disconnect()
  })

  it('persists the request choice and activates only the selected Mess subscription after allocation', async () => {
    const [messRequest, roomOnlyRequest] = await Promise.all([
      RoomRequest.findOne({ studentId: messStudentId }).lean(),
      RoomRequest.findOne({ studentId: roomOnlyStudentId }).lean(),
    ])
    expect(messRequest).toMatchObject({ billingCategory: 'Room + Mess' })
    expect(messRequest?.messPlanId).toBeTruthy()
    expect(roomOnlyRequest).toMatchObject({ billingCategory: 'Room Only', messPlanId: null })
    expect(await MessSubscription.countDocuments({ studentId: messStudentId })).toBe(0)

    const messAllotment = await request(app)
      .post('/api/hostel/allotments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: messStudentId, roomId, bedNo: 'A', requestId: messRequest!._id.toString() })
    expect(messAllotment.status).toBe(201)
    const subscription = await MessSubscription.findOne({ studentId: messStudentId, status: 'Active' }).lean()
    const plan = await MessPlan.findById(messRequest?.messPlanId).lean()
    expect(subscription).toMatchObject({ planId: plan?._id, planName: plan?.name, monthlyFee: plan?.monthlyFee })

    const roomOnlyAllotment = await request(app)
      .post('/api/hostel/allotments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: roomOnlyStudentId, roomId, bedNo: 'B', requestId: roomOnlyRequest!._id.toString() })
    expect(roomOnlyAllotment.status).toBe(201)
    expect(await MessSubscription.countDocuments({ studentId: roomOnlyStudentId })).toBe(0)

    const [messBill, roomOnlyBill] = await Promise.all([
      Bill.findOne({ studentId: messStudentId }).lean(),
      Bill.findOne({ studentId: roomOnlyStudentId }).lean(),
    ])
    expect(messBill?.items).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'Room Rent', amount: 4500, category: 'Rent' }),
      expect.objectContaining({ name: 'Standard', amount: 5200, category: 'Mess' }),
    ]))
    expect(messBill?.totalAmount).toBe(9700)
    expect(roomOnlyBill?.items).toEqual([expect.objectContaining({ name: 'Room Rent', amount: 4500, category: 'Rent' })])
    expect(roomOnlyBill?.totalAmount).toBe(4500)

    const repeatedAllocation = await request(app)
      .post('/api/hostel/allotments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ studentId: messStudentId, roomId, bedNo: 'A', requestId: messRequest!._id.toString() })
    expect(repeatedAllocation.status).toBe(409)
    expect(await Bill.countDocuments({ studentId: messStudentId })).toBe(1)

    const studentToken = jwt.sign({ role: 'student' }, env.accessSecret, { subject: messStudentId, expiresIn: '1h' })
    const paid = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ billId: messBill?._id.toString(), method: 'JazzCash' })
    expect(paid.status).toBe(201)
    expect((await Bill.findById(messBill?._id).lean())?.status).toBe('Paid')
    const studentBills = await request(app).get('/api/billing').set('Authorization', `Bearer ${studentToken}`)
    const adminBills = await request(app).get('/api/billing').set('Authorization', `Bearer ${adminToken}`)
    expect(studentBills.body.data.find((bill: any) => bill._id === messBill?._id.toString()).status).toBe('Paid')
    expect(adminBills.body.data.find((bill: any) => bill._id === messBill?._id.toString()).status).toBe('Paid')
  })
})

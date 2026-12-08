import request from 'supertest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { app } from './app'
import { connectDatabase } from './config/database'
import { env } from './config/env'
import { User } from './modules/auth/model'
import { GuestMealRequest, MessMenu, MessSubscription } from './modules/mess/model'

describe('Guest meal requests', () => {
  const suffix = Date.now().toString()
  const studentEmail = `guest.student.${suffix}@hostelops.test`
  const otherStudentEmail = `guest.other.${suffix}@hostelops.test`
  const adminEmail = `guest.admin.${suffix}@hostelops.test`
  const cycle = `guest-meal-test-${suffix}`
  let studentId = ''
  let studentToken = ''
  let otherStudentToken = ''
  let adminToken = ''
  let requestId = ''

  beforeAll(async () => {
    await connectDatabase()
    const [student, otherStudent, admin] = await User.create([
      { name: 'Guest Meal Student', email: studentEmail, passwordHash: 'hash', role: 'student', status: 'Active' },
      { name: 'Other Student', email: otherStudentEmail, passwordHash: 'hash', role: 'student', status: 'Active' },
      { name: 'Guest Meal Admin', email: adminEmail, passwordHash: 'hash', role: 'admin', status: 'Active' },
    ])
    studentId = student._id.toString()
    studentToken = jwt.sign({ role: 'student' }, env.accessSecret, { subject: studentId, expiresIn: '1h' })
    otherStudentToken = jwt.sign({ role: 'student' }, env.accessSecret, { subject: otherStudent._id.toString(), expiresIn: '1h' })
    adminToken = jwt.sign({ role: 'admin' }, env.accessSecret, { subject: admin._id.toString(), expiresIn: '1h' })
    await MessMenu.create({ cycle, rates: { breakfast: 180, lunch: 280, dinner: 300, monthlyFlat: 12000 } })
  })

  afterAll(async () => {
    await GuestMealRequest.deleteMany({ studentId })
    await MessMenu.deleteOne({ cycle })
    await User.deleteMany({ email: { $in: [studentEmail, otherStudentEmail, adminEmail] } })
    await mongoose.disconnect()
  })

  it('creates, scopes, and lets an admin review a guest meal request', async () => {
    const date = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
    const created = await request(app)
      .post('/api/mess/guest-meals')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ date, meal: 'Dinner', count: 2 })
    expect(created.status).toBe(201)
    expect(created.body.data.totalAmount).toBe(created.body.data.unitPrice * 2)
    requestId = created.body.data._id

    const mine = await request(app)
      .get('/api/mess/guest-meals')
      .set('Authorization', `Bearer ${studentToken}`)
    expect(mine.status).toBe(200)
    expect(mine.body.data.some((item: any) => item._id === requestId)).toBe(true)

    const otherStudent = await request(app)
      .get('/api/mess/guest-meals')
      .set('Authorization', `Bearer ${otherStudentToken}`)
    expect(otherStudent.status).toBe(200)
    expect(otherStudent.body.data.some((item: any) => item._id === requestId)).toBe(false)

    const reviewed = await request(app)
      .patch(`/api/mess/guest-meals/${requestId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Approved' })
    expect(reviewed.status).toBe(200)
    expect(reviewed.body.data.status).toBe('Approved')
  })

  it('rejects unauthorized guest meal review', async () => {
    const response = await request(app)
      .patch(`/api/mess/guest-meals/${requestId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'Rejected' })
    expect(response.status).toBe(403)
  })
})

describe('Mess plan management', () => {
  const suffix = Date.now().toString()
  const adminEmail = `plan.admin.${suffix}@hostelops.test`
  const studentEmail = `plan.student.${suffix}@hostelops.test`
  let adminToken = ''
  let studentId = ''
  let originalStandard: any

  beforeAll(async () => {
    await connectDatabase()
    const [admin, student] = await User.create([
      { name: 'Plan Admin', email: adminEmail, passwordHash: 'hash', role: 'admin', status: 'Active' },
      { name: 'Plan Student', email: studentEmail, passwordHash: 'hash', role: 'student', status: 'Active' },
    ])
    studentId = student._id.toString()
    adminToken = jwt.sign({ role: 'admin' }, env.accessSecret, { subject: admin._id.toString(), expiresIn: '1h' })
    const plans = await request(app).get('/api/mess/plans').set('Authorization', `Bearer ${adminToken}`)
    originalStandard = plans.body.data.find((plan: any) => plan.slug === 'standard')
    await MessSubscription.create({ studentId, planName: 'Standard', monthlyFee: 5200, status: 'Active' })
  })

  afterAll(async () => {
    if (originalStandard) {
      await request(app)
        .patch('/api/mess/plans/standard')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: originalStandard.name, monthlyFee: originalStandard.monthlyFee })
      for (const day of originalStandard.days) {
        await request(app)
          .patch(`/api/mess/plans/standard/days/${day.day}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ breakfast: day.breakfast, lunch: day.lunch, dinner: day.dinner })
      }
    }
    await MessSubscription.deleteMany({ studentId })
    await User.deleteMany({ email: { $in: [adminEmail, studentEmail] } })
    await mongoose.disconnect()
  })

  it('creates the three default plans and persists individual-day changes without changing subscription snapshots', async () => {
    const listed = await request(app).get('/api/mess/plans').set('Authorization', `Bearer ${adminToken}`)
    expect(listed.status).toBe(200)
    expect(listed.body.data.map((plan: any) => [plan.name, plan.monthlyFee])).toEqual(
      expect.arrayContaining([['Standard', 5200], ['Premium', 6000], ['Deluxe', 7000]]),
    )

    const changedDetails = await request(app)
      .patch('/api/mess/plans/standard')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Standard Updated', monthlyFee: 5300 })
    expect(changedDetails.status).toBe(200)
    expect(changedDetails.body.data.monthlyFee).toBe(5300)

    const changedDay = await request(app)
      .patch('/api/mess/plans/standard/days/Monday')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        breakfast: { dish: 'Updated Breakfast', items: ['Updated Breakfast'] },
        lunch: originalStandard.days.find((day: any) => day.day === 'Monday').lunch,
        dinner: originalStandard.days.find((day: any) => day.day === 'Monday').dinner,
      })
    expect(changedDay.status).toBe(200)
    expect(changedDay.body.data.days.find((day: any) => day.day === 'Monday').breakfast.dish).toBe('Updated Breakfast')
    expect((await MessSubscription.findOne({ studentId }).lean())?.monthlyFee).toBe(5200)
  })
})

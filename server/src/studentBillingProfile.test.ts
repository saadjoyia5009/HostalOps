import request from 'supertest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { app } from './app'
import { connectDatabase } from './config/database'
import { env } from './config/env'
import { User } from './modules/auth/model'
import { Room } from './modules/hostel/model'
import { PaymentCard } from './modules/payments/model'

describe('Student Profile, Dynamic Billing Card, and Mobile Wallets', () => {
  const suffix = Date.now().toString()
  let studentAId = ''
  let studentBId = ''
  let tokenA = ''
  let tokenB = ''
  let cardId = ''

  beforeAll(async () => {
    await connectDatabase()
    const [studentA, studentB] = await User.create([
      {
        name: 'Zainab Tariq',
        email: `zainab.${suffix}@hostelops.test`,
        passwordHash: 'hash',
        role: 'student',
        status: 'Active',
        phone: '03001112233',
        rollNo: `SP24-${suffix.slice(-4)}`,
        department: 'Computer Science',
        gender: 'Female',
      },
      {
        name: 'Hamza Raza',
        email: `hamza.${suffix}@hostelops.test`,
        passwordHash: 'hash',
        role: 'student',
        status: 'Active',
        phone: '03219998877',
      },
    ])
    studentAId = studentA._id.toString()
    studentBId = studentB._id.toString()
    tokenA = jwt.sign({ sub: studentAId, role: 'student', email: studentA.email }, env.accessSecret)
    tokenB = jwt.sign({ sub: studentBId, role: 'student', email: studentB.email }, env.accessSecret)
  })

  afterAll(async () => {
    await PaymentCard.deleteMany({ studentId: { $in: [studentAId, studentBId] } })
    await User.deleteMany({ _id: { $in: [studentAId, studentBId] } })
    await mongoose.disconnect()
  })

  it('loads and updates only the authenticated student profile fields including name, email, and phone', async () => {
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenA}`)

    expect(meRes.status).toBe(200)
    expect(meRes.body.user.name).toBe('Zainab Tariq')
    expect(meRes.body.user.phone).toBe('03001112233')

    const updatedEmail = `zainab.updated.${suffix}@hostelops.test`
    const patchRes = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        name: 'Zainab Tariq Malik',
        email: updatedEmail,
        phone: '03007776655',
        emergencyContact: '03110009988',
      })

    expect(patchRes.status).toBe(200)
    expect(patchRes.body.user.name).toBe('Zainab Tariq Malik')
    expect(patchRes.body.user.email).toBe(updatedEmail)
    expect(patchRes.body.user.phone).toBe('03007776655')
    expect(patchRes.body.user.emergencyContact).toBe('03110009988')

    // Reject duplicate email belonging to another student
    const dupRes = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ email: `hamza.${suffix}@hostelops.test` })

    expect(dupRes.status).toBe(409)

    // Verify Student B's profile was not affected
    const bRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenB}`)
    expect(bRes.status).toBe(200)
    expect(bRes.body.user.name).toBe('Hamza Raza')
  })

  it('adds, edits, and removes tokenized payment cards without storing raw card number or CVV', async () => {
    const createRes = await request(app)
      .post('/api/payments/methods/cards')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        cardholderName: 'Zainab Tariq Malik',
        cardNumber: '4532 8921 7840 9124',
        expiry: '08/28',
        cvv: '456',
      })

    expect(createRes.status).toBe(201)
    expect(createRes.body.data.brand).toBe('Visa')
    expect(createRes.body.data.last4).toBe('9124')
    expect(createRes.body.data.cardholderName).toBe('Zainab Tariq Malik')
    cardId = createRes.body.data._id

    // Verify raw cardNumber and cvv are not stored in MongoDB
    const rawDoc = await PaymentCard.findById(cardId).select('+providerToken').lean() as Record<string, any>
    expect(rawDoc).toBeTruthy()
    expect(rawDoc.cardNumber).toBeUndefined()
    expect(rawDoc.cvv).toBeUndefined()
    expect(typeof rawDoc.providerToken).toBe('string')
    expect(rawDoc.providerToken.startsWith('tok_')).toBe(true)

    // Student B cannot update or delete Student A's card
    const forbiddenPatch = await request(app)
      .patch(`/api/payments/methods/cards/${cardId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        cardholderName: 'Hamza Raza',
        cardNumber: '5123456789012345',
        expiry: '11/29',
        cvv: '999',
      })
    expect(forbiddenPatch.status).toBe(404)

    // Student A can update their own card
    const updateRes = await request(app)
      .patch(`/api/payments/methods/cards/${cardId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        cardholderName: 'Zainab Malik',
        cardNumber: '5123 4567 8901 4321',
        expiry: '12/29',
        cvv: '789',
      })
    expect(updateRes.status).toBe(200)
    expect(updateRes.body.data.brand).toBe('Mastercard')
    expect(updateRes.body.data.last4).toBe('4321')

    // Student A can remove their own card
    const delRes = await request(app)
      .delete(`/api/payments/methods/cards/${cardId}`)
      .set('Authorization', `Bearer ${tokenA}`)
    expect(delRes.status).toBe(204)
  })

  it('saves and displays JazzCash and Easypaisa numbers linked to the logged-in student', async () => {
    const putRes = await request(app)
      .put('/api/payments/methods/wallets')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        jazzCashNumber: '03001234567',
        easypaisaNumber: '03459876543',
      })

    expect(putRes.status).toBe(200)
    expect(putRes.body.data.jazzCashNumber).toBe('03001234567')
    expect(putRes.body.data.easypaisaNumber).toBe('03459876543')

    const methodsRes = await request(app)
      .get('/api/payments/methods')
      .set('Authorization', `Bearer ${tokenA}`)
    expect(methodsRes.status).toBe(200)
    expect(methodsRes.body.data.name).toBe('Zainab Tariq Malik')
    expect(methodsRes.body.data.jazzCashNumber).toBe('03001234567')
    expect(methodsRes.body.data.easypaisaNumber).toBe('03459876543')

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenA}`)
    expect(meRes.status).toBe(200)
    expect(meRes.body.user.jazzCashNumber).toBe('03001234567')
    expect(meRes.body.user.easypaisaNumber).toBe('03459876543')
    expect(meRes.body.user.room).toBe('')
    expect(meRes.body.user.allocatedRoom).toBeNull()

    // Assign an existing room and verify roomNo, floorName, and type appear on /api/auth/me
    const sampleRoom = await Room.findOne().lean()
    if (sampleRoom) {
      await User.findByIdAndUpdate(studentAId, { roomId: sampleRoom._id })
      const withRoomRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${tokenA}`)
      expect(withRoomRes.status).toBe(200)
      expect(withRoomRes.body.user.room).toContain(sampleRoom.roomNo)
      expect(withRoomRes.body.user.room).toContain(sampleRoom.floorName)
      expect(withRoomRes.body.user.room).toContain(sampleRoom.type)
      expect(withRoomRes.body.user.allocatedRoom).toEqual({
        roomNo: sampleRoom.roomNo,
        floorName: sampleRoom.floorName,
        type: sampleRoom.type,
      })
    }
  })
})

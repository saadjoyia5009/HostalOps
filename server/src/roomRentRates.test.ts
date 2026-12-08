import request from 'supertest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { app } from './app'
import { connectDatabase } from './config/database'
import { env } from './config/env'
import { User } from './modules/auth/model'
import { Floor, Room } from './modules/hostel/model'
import { ensure75Rooms } from './modules/hostel/seed75Rooms'

describe('Dynamic Floor-Wise Room Rent Rates (9 combinations)', () => {
  const suffix = Date.now().toString()
  let studentId = ''
  let adminId = ''
  let studentToken = ''
  let adminToken = ''

  beforeAll(async () => {
    await connectDatabase()
    await ensure75Rooms()

    const [student, admin] = await User.create([
      {
        name: 'Rent Check Student',
        email: `rent.student.${suffix}@hostelops.test`,
        passwordHash: 'h',
        role: 'student',
        status: 'Active',
      },
      {
        name: 'Rent Check Admin',
        email: `rent.admin.${suffix}@hostelops.test`,
        passwordHash: 'h',
        role: 'admin',
        status: 'Active',
      },
    ])
    studentId = student._id.toString()
    adminId = admin._id.toString()
    studentToken = jwt.sign({ sub: studentId, role: 'student' }, env.accessSecret)
    adminToken = jwt.sign({ sub: adminId, role: 'admin' }, env.accessSecret)
  }, 25000)

  afterAll(async () => {
    const ids = [studentId, adminId].filter(Boolean)
    if (ids.length > 0) {
      await User.deleteMany({ _id: { $in: ids } })
    }
    await mongoose.disconnect()
  })

  it('returns configured rents for all 9 Ground/First/Second Floor x Single/Double/Triple combinations', async () => {
    const res = await request(app)
      .get('/api/hostel/rent-rates')
      .set('Authorization', `Bearer ${studentToken}`)

    expect(res.status).toBe(200)
    const { floors, ratesByFloor } = res.body.data

    const floorNames = floors.map((f: any) => f.name)
    expect(floorNames).toEqual(expect.arrayContaining(['Ground Floor', 'First Floor', 'Second Floor']))

    // Ground Floor: Single 7000, Double 4500, Triple 2500
    expect(ratesByFloor['Ground Floor'].Single).toMatchObject({ beds: 1, rent: 7000 })
    expect(ratesByFloor['Ground Floor'].Double).toMatchObject({ beds: 2, rent: 4500 })
    expect(ratesByFloor['Ground Floor'].Triple).toMatchObject({ beds: 3, rent: 2500 })

    // First Floor: Single 8000, Double 5500, Triple 3500
    expect(ratesByFloor['First Floor'].Single).toMatchObject({ beds: 1, rent: 8000 })
    expect(ratesByFloor['First Floor'].Double).toMatchObject({ beds: 2, rent: 5500 })
    expect(ratesByFloor['First Floor'].Triple).toMatchObject({ beds: 3, rent: 3500 })

    // Second Floor: Single 8500, Double 6000, Triple 3000
    expect(ratesByFloor['Second Floor'].Single).toMatchObject({ beds: 1, rent: 8500 })
    expect(ratesByFloor['Second Floor'].Double).toMatchObject({ beds: 2, rent: 6000 })
    expect(ratesByFloor['Second Floor'].Triple).toMatchObject({ beds: 3, rent: 3000 })
  })

  it('reflects Admin rent updates immediately without frontend changes', async () => {
    const g01 = await Room.findOne({ roomNo: 'G01' }).lean()
    expect(g01).toBeTruthy()
    const originalRent = g01!.rent

    try {
      const patchRes = await request(app)
        .patch(`/api/hostel/rooms/${g01!._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ rent: 7750 })
      expect(patchRes.status).toBe(200)

      const rateRes = await request(app)
        .get('/api/hostel/rent-rates')
        .set('Authorization', `Bearer ${studentToken}`)
      expect(rateRes.status).toBe(200)
      expect(rateRes.body.data.ratesByFloor['Ground Floor'].Single.rent).toBe(7750)
    } finally {
      await Room.findByIdAndUpdate(g01!._id, { rent: originalRent })
    }
  })
})

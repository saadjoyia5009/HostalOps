import request from 'supertest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { app } from './app'
import { connectDatabase } from './config/database'
import { env } from './config/env'
import { User } from './modules/auth/model'
import { Floor, Room } from './modules/hostel/model'
import { Notice, Notification } from './modules/notices/model'

describe('Admin Notices & Floor-Targeted Student Visibility', () => {
  const suffix = Date.now().toString()
  let adminId = ''
  let studentFloor1Id = ''
  let studentFloor2Id = ''
  let studentFloor3Id = ''
  let studentUnassignedId = ''
  let adminToken = ''
  let studentFloor1Token = ''
  let studentFloor2Token = ''
  let studentFloor3Token = ''
  let studentUnassignedToken = ''
  let floor1Id = ''
  let floor2Id = ''
  let floor3Id = ''
  let room1Id = ''
  let room2Id = ''
  let room3Id = ''
  const createdNoticeIds: string[] = []

  beforeAll(async () => {
    await connectDatabase()

    const floor1 = await Floor.create({
      floorNumber: 9101 + (Number(suffix.slice(-3)) % 300),
      name: `Test Ground Floor ${suffix}`,
      wing: 'Test Wing',
      capacity: 10,
      roomCapacity: 5,
    })
    const floor2 = await Floor.create({
      floorNumber: 9401 + (Number(suffix.slice(-3)) % 300),
      name: `Test First Floor ${suffix}`,
      wing: 'Test Wing',
      capacity: 10,
      roomCapacity: 5,
    })
    const floor3 = await Floor.create({
      floorNumber: 9701 + (Number(suffix.slice(-3)) % 300),
      name: `Test Second Floor ${suffix}`,
      wing: 'Test Wing',
      capacity: 10,
      roomCapacity: 5,
    })
    floor1Id = floor1._id.toString()
    floor2Id = floor2._id.toString()
    floor3Id = floor3._id.toString()

    const [room1, room2, room3] = await Room.create([
      {
        roomNo: `T1-${suffix.slice(-4)}`,
        floorId: floor1._id,
        floorName: floor1.name,
        type: 'Single',
        rent: 10000,
        capacity: 1,
        occupiedBeds: 1,
        status: 'Occupied',
      },
      {
        roomNo: `T2-${suffix.slice(-4)}`,
        floorId: floor2._id,
        floorName: floor2.name,
        type: 'Single',
        rent: 10000,
        capacity: 1,
        occupiedBeds: 1,
        status: 'Occupied',
      },
      {
        roomNo: `T3-${suffix.slice(-4)}`,
        floorId: floor3._id,
        floorName: floor3.name,
        type: 'Single',
        rent: 10000,
        capacity: 1,
        occupiedBeds: 1,
        status: 'Occupied',
      },
    ])
    room1Id = room1._id.toString()
    room2Id = room2._id.toString()
    room3Id = room3._id.toString()

    const [admin, s1, s2, s3, s4] = await User.create([
      { name: 'Notice Admin', email: `notice.admin.${suffix}@hostelops.test`, passwordHash: 'h', role: 'admin', status: 'Active' },
      { name: 'Floor1 Student', email: `notice.f1.${suffix}@hostelops.test`, passwordHash: 'h', role: 'student', status: 'Active', rollNo: `F1-${suffix.slice(-3)}`, roomId: room1._id },
      { name: 'Floor2 Student', email: `notice.f2.${suffix}@hostelops.test`, passwordHash: 'h', role: 'student', status: 'Active', rollNo: `F2-${suffix.slice(-3)}`, roomId: room2._id },
      { name: 'Floor3 Student', email: `notice.f3.${suffix}@hostelops.test`, passwordHash: 'h', role: 'student', status: 'Active', rollNo: `F3-${suffix.slice(-3)}`, roomId: room3._id },
      { name: 'Unassigned Student', email: `notice.un.${suffix}@hostelops.test`, passwordHash: 'h', role: 'student', status: 'Active', rollNo: `UN-${suffix.slice(-3)}` },
    ])

    adminId = admin._id.toString()
    studentFloor1Id = s1._id.toString()
    studentFloor2Id = s2._id.toString()
    studentFloor3Id = s3._id.toString()
    studentUnassignedId = s4._id.toString()

    adminToken = jwt.sign({ sub: adminId, role: 'admin' }, env.accessSecret)
    studentFloor1Token = jwt.sign({ sub: studentFloor1Id, role: 'student' }, env.accessSecret)
    studentFloor2Token = jwt.sign({ sub: studentFloor2Id, role: 'student' }, env.accessSecret)
    studentFloor3Token = jwt.sign({ sub: studentFloor3Id, role: 'student' }, env.accessSecret)
    studentUnassignedToken = jwt.sign({ sub: studentUnassignedId, role: 'student' }, env.accessSecret)
  })

  afterAll(async () => {
    if (createdNoticeIds.length > 0) {
      await Notification.deleteMany({ noticeId: { $in: createdNoticeIds } })
      await Notice.deleteMany({ _id: { $in: createdNoticeIds } })
    }
    await User.deleteMany({ _id: { $in: [adminId, studentFloor1Id, studentFloor2Id, studentFloor3Id, studentUnassignedId] } })
    await Room.deleteMany({ _id: { $in: [room1Id, room2Id, room3Id] } })
    await Floor.deleteMany({ _id: { $in: [floor1Id, floor2Id, floor3Id] } })
    await mongoose.disconnect()
  })

  it('allows Admin to publish an All-residents notice visible to every student and persisted across fetches', async () => {
    const res = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: `All Hostel Notice ${suffix}`,
        body: 'Water maintenance from 2 PM to 4 PM.',
        category: 'Maintenance',
        audience: 'All',
        targetIds: [],
        targetLabel: 'All Residents',
      })

    expect(res.status).toBe(201)
    const noticeId = res.body.data._id
    createdNoticeIds.push(noticeId)

    for (const token of [studentFloor1Token, studentFloor2Token, studentUnassignedToken]) {
      const listRes = await request(app).get('/api/notices').set('Authorization', `Bearer ${token}`)
      expect(listRes.status).toBe(200)
      expect(listRes.body.data.some((n: any) => n._id === noticeId)).toBe(true)

      const notifRes = await request(app).get('/api/notices/notifications').set('Authorization', `Bearer ${token}`)
      expect(notifRes.status).toBe(200)
      expect(notifRes.body.data.some((n: any) => n.noticeId === noticeId)).toBe(true)
    }
  })

  it('targets floor-specific notices exclusively to students allocated to each individual floor', async () => {
    const f1Res = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: `Ground Floor Only ${suffix}`,
        body: 'Ground floor inspection at 5 PM.',
        category: 'Info',
        audience: 'Floor',
        targetIds: [floor1Id],
        targetFloor: `Test Ground Floor ${suffix}`,
        targetLabel: `Test Ground Floor ${suffix}`,
      })
    expect(f1Res.status).toBe(201)
    const f1NoticeId = f1Res.body.data._id
    createdNoticeIds.push(f1NoticeId)

    const f2Res = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: `First Floor Only ${suffix}`,
        body: 'First floor Wi-Fi router upgrade.',
        category: 'Urgent',
        audience: 'Floor',
        targetIds: [floor2Id],
        targetFloor: `Test First Floor ${suffix}`,
        targetLabel: `Test First Floor ${suffix}`,
      })
    expect(f2Res.status).toBe(201)
    const f2NoticeId = f2Res.body.data._id
    createdNoticeIds.push(f2NoticeId)

    const f3Res = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: `Second Floor Only ${suffix}`,
        body: 'Second floor study lamp check.',
        category: 'Info',
        audience: 'Floor',
        targetIds: [floor3Id],
        targetFloor: `Test Second Floor ${suffix}`,
        targetLabel: `Test Second Floor ${suffix}`,
      })
    expect(f3Res.status).toBe(201)
    const f3NoticeId = f3Res.body.data._id
    createdNoticeIds.push(f3NoticeId)

    // Floor 1 student sees Floor 1 notice only
    const s1Notices = await request(app).get('/api/notices').set('Authorization', `Bearer ${studentFloor1Token}`)
    expect(s1Notices.body.data.some((n: any) => n._id === f1NoticeId)).toBe(true)
    expect(s1Notices.body.data.some((n: any) => n._id === f2NoticeId)).toBe(false)
    expect(s1Notices.body.data.some((n: any) => n._id === f3NoticeId)).toBe(false)

    // Floor 2 student sees Floor 2 notice only
    const s2Notices = await request(app).get('/api/notices').set('Authorization', `Bearer ${studentFloor2Token}`)
    expect(s2Notices.body.data.some((n: any) => n._id === f2NoticeId)).toBe(true)
    expect(s2Notices.body.data.some((n: any) => n._id === f1NoticeId)).toBe(false)
    expect(s2Notices.body.data.some((n: any) => n._id === f3NoticeId)).toBe(false)

    // Floor 3 (Second Floor) student sees Floor 3 notice only
    const s3Notices = await request(app).get('/api/notices').set('Authorization', `Bearer ${studentFloor3Token}`)
    expect(s3Notices.body.data.some((n: any) => n._id === f3NoticeId)).toBe(true)
    expect(s3Notices.body.data.some((n: any) => n._id === f1NoticeId)).toBe(false)
    expect(s3Notices.body.data.some((n: any) => n._id === f2NoticeId)).toBe(false)

    // Unassigned student sees no floor-specific notices
    const sUnNotices = await request(app).get('/api/notices').set('Authorization', `Bearer ${studentUnassignedToken}`)
    expect(sUnNotices.body.data.some((n: any) => n._id === f1NoticeId)).toBe(false)
    expect(sUnNotices.body.data.some((n: any) => n._id === f2NoticeId)).toBe(false)
    expect(sUnNotices.body.data.some((n: any) => n._id === f3NoticeId)).toBe(false)

    // Notifications fan-out matches floor allocation
    const s1Notifs = await request(app).get('/api/notices/notifications').set('Authorization', `Bearer ${studentFloor1Token}`)
    expect(s1Notifs.body.data.some((n: any) => n.noticeId === f1NoticeId)).toBe(true)
    expect(s1Notifs.body.data.some((n: any) => n.noticeId === f2NoticeId)).toBe(false)
  })

  it('targets specific individual students and exposes real floors and students for Admin', async () => {
    const [floorsRes, studentsRes] = await Promise.all([
      request(app).get('/api/hostel/floors').set('Authorization', `Bearer ${adminToken}`),
      request(app).get('/api/hostel/students').set('Authorization', `Bearer ${adminToken}`),
    ])
    expect(floorsRes.status).toBe(200)
    expect(floorsRes.body.data.some((f: any) => f._id === floor1Id)).toBe(true)
    expect(floorsRes.body.data.some((f: any) => f._id === floor2Id)).toBe(true)
    expect(floorsRes.body.data.some((f: any) => f._id === floor3Id)).toBe(true)

    expect(studentsRes.status).toBe(200)
    expect(studentsRes.body.data.some((s: any) => s._id === studentFloor1Id && s.rollNo)).toBe(true)

    const specRes = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: `Individual Student Notice ${suffix}`,
        body: 'Please visit the warden office.',
        category: 'Urgent',
        audience: 'Students',
        targetIds: [studentFloor2Id],
        targetLabel: '1 Specific Student(s)',
      })
    expect(specRes.status).toBe(201)
    const specId = specRes.body.data._id
    createdNoticeIds.push(specId)

    const s2List = await request(app).get('/api/notices').set('Authorization', `Bearer ${studentFloor2Token}`)
    expect(s2List.body.data.some((n: any) => n._id === specId)).toBe(true)

    const s1List = await request(app).get('/api/notices').set('Authorization', `Bearer ${studentFloor1Token}`)
    expect(s1List.body.data.some((n: any) => n._id === specId)).toBe(false)
  })

  it('prevents students from creating, editing, or deleting notices, and allows Admin to edit and delete', async () => {
    const noticeId = createdNoticeIds[0]

    const forbiddenPost = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${studentFloor1Token}`)
      .send({ title: 'Hack', body: 'Hack', audience: 'All' })
    expect(forbiddenPost.status).toBe(403)

    const forbiddenPatch = await request(app)
      .patch(`/api/notices/${noticeId}`)
      .set('Authorization', `Bearer ${studentFloor1Token}`)
      .send({ title: 'Hack' })
    expect(forbiddenPatch.status).toBe(403)

    const forbiddenDelete = await request(app)
      .delete(`/api/notices/${noticeId}`)
      .set('Authorization', `Bearer ${studentFloor1Token}`)
    expect(forbiddenDelete.status).toBe(403)

    // Admin updates and deletes
    const patchRes = await request(app)
      .patch(`/api/notices/${noticeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: `Updated Notice ${suffix}`, body: 'Updated body' })
    expect(patchRes.status).toBe(200)
    expect(patchRes.body.data.title).toBe(`Updated Notice ${suffix}`)

    const delRes = await request(app)
      .delete(`/api/notices/${noticeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
    expect(delRes.status).toBe(200)

    const afterDel = await request(app).get('/api/notices').set('Authorization', `Bearer ${adminToken}`)
    expect(afterDel.body.data.some((n: any) => n._id === noticeId)).toBe(false)
  })
})

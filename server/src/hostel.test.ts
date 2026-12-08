import request from 'supertest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { app } from './app'
import { connectDatabase } from './config/database'
import { env } from './config/env'
import { Floor, Room, RoomRequest, Allotment, RoomOffer } from './modules/hostel/model'
import { deleteStudentTransactionally } from './modules/hostel/studentDeletion'
import { Bill } from './modules/billing/model'
import { AuditLog } from './modules/audit/model'
import { Notification } from './modules/notices/model'
import { Complaint } from './modules/complaints/model'
import { User } from './modules/auth/model'

describe('Hostel Module Remediation Tests', () => {
  let adminToken: string
  let studentToken: string
  let adminUserId: string
  let studentUserId: string

  beforeAll(async () => {
    await connectDatabase()

    // Create or reuse Admin user for testing
    let admin = await User.findOne({ email: 'test.admin@hostelops.edu' })
    if (!admin) {
      admin = await User.create({
        name: 'Test Admin',
        email: 'test.admin@hostelops.edu',
        passwordHash: 'hashed',
        role: 'admin',
        status: 'Active',
      })
    }
    adminUserId = admin._id.toString()
    adminToken = jwt.sign({ role: 'admin' }, env.accessSecret, { subject: adminUserId, expiresIn: '1h' })

    // Create student user
    let student = await User.findOne({ email: 'test.student@hostelops.edu' })
    if (!student) {
      student = await User.create({
        name: 'Test Student',
        email: 'test.student@hostelops.edu',
        passwordHash: 'hashed',
        role: 'student',
        status: 'Pending',
      })
    }
    studentUserId = student._id.toString()
    studentToken = jwt.sign({ role: 'student' }, env.accessSecret, { subject: studentUserId, expiresIn: '1h' })
  })

  afterAll(async () => {
    // Cleanup test artifacts
    await Floor.deleteMany({ floorNumber: { $in: [888, 889, 890] } })
    await Room.deleteMany({ roomNo: { $regex: /^(TEST-888|888|889|890)/ } })
    await RoomRequest.deleteMany({ remarks: 'Test Room Request' })
    await User.deleteMany({ email: /@test-student\.hostelops\.edu$/ })
    await mongoose.disconnect()
  })

  describe('Task 1: Duplicate Key Error Handling (HTTP 409)', () => {
    it('returns 409 Conflict with clear message when creating floor with duplicate floorNumber', async () => {
      await Floor.deleteMany({ floorNumber: 888 })

      // First create floor 888
      const res1 = await request(app)
        .post('/api/hostel/floors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Floor 888',
          floorNumber: 888,
          roomCapacity: 10,
        })
      expect(res1.status).toBe(201)

      // Second create with duplicate floorNumber 888
      const res2 = await request(app)
        .post('/api/hostel/floors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Floor 888 Duplicate',
          floorNumber: 888,
          roomCapacity: 10,
        })
      expect(res2.status).toBe(409)
      expect(res2.body.message).toContain('Floor number 888 already exists')
    })
  })

  describe('Task 2: Student Approval Status Synchronization', () => {
    it('approves room request and activates student account without allocating room', async () => {
      // Ensure student starts in Pending status
      await User.findByIdAndUpdate(studentUserId, { status: 'Pending', roomId: null, bedNo: null })

      const req = await RoomRequest.create({
        studentId: studentUserId,
        studentName: 'Test Student',
        roomTypePref: 'Double',
        floorPref: 'Any',
        remarks: 'Test Room Request',
        status: 'Pending',
      })

      const res = await request(app)
        .patch(`/api/hostel/room-requests/${req._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'Approved' })

      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('Approved')

      // Verify student account status became Active
      const updatedStudent = await User.findById(studentUserId)
      expect(updatedStudent?.status).toBe('Active')

      // Verify approval DID NOT automatically allocate a room
      expect(updatedStudent?.roomId).toBeNull()
      expect(updatedStudent?.bedNo).toBeNull()
    })
  })

  describe('Task 3: Admin-Created Students with Room Assignment', () => {
    let testRoomId: string

    beforeAll(async () => {
      await Room.deleteMany({ roomNo: 'TEST-888A' })
      const floor = await Floor.findOne({ floorNumber: 888 })
      const room = await Room.create({
        roomNo: 'TEST-888A',
        floorId: floor!._id,
        floorName: floor!.name,
        type: 'Single',
        rent: 15000,
        capacity: 1,
        occupiedBeds: 0,
        status: 'Vacant',
        beds: [{ bedNo: 'Bed 01', isVacant: true, studentId: null }],
      })
      testRoomId = room._id.toString()
    })

    it('creates student without room assignment when roomNo is omitted', async () => {
      const uniqueRoll = `NO-ROOM-${Date.now()}`
      const res = await request(app)
        .post('/api/hostel/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Student Without Room',
          rollNo: uniqueRoll,
          department: 'Computer Science',
          gender: 'Male',
        })

      expect(res.status).toBe(201)
      expect(res.body.data.roomId).toBeNull()
      expect(res.body.data.bedNo).toBeNull()
      expect(res.body.data.status).toBe('Active')
    })

    it('rejects student creation with 404 when roomNo does not exist', async () => {
      const res = await request(app)
        .post('/api/hostel/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Student Invalid Room',
          rollNo: `INV-ROOM-${Date.now()}`,
          roomNo: 'NONEXISTENT-9999',
        })

      expect(res.status).toBe(404)
      expect(res.body.message).toContain('not found')
    })

    it('allocates bed and updates room occupancy when valid roomNo is provided', async () => {
      const uniqueRoll = `WITH-ROOM-${Date.now()}`
      const res = await request(app)
        .post('/api/hostel/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Student With Room',
          rollNo: uniqueRoll,
          department: 'Software Engineering',
          roomNo: 'TEST-888A',
        })

      expect(res.status).toBe(201)
      expect(res.body.data.roomId).toBe(testRoomId)
      expect(res.body.data.bedNo).toBe('Bed 01')

      // Verify room status changed to Occupied (1/1 beds)
      const updatedRoom = await Room.findById(testRoomId)
      expect(updatedRoom?.occupiedBeds).toBe(1)
      expect(updatedRoom?.status).toBe('Occupied')
      expect(updatedRoom?.beds[0].isVacant).toBe(false)
    })

    it('rejects allocation with 409 when room has reached full capacity', async () => {
      const res = await request(app)
        .post('/api/hostel/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Student Full Capacity',
          rollNo: `FULL-${Date.now()}`,
          roomNo: 'TEST-888A',
        })

      expect(res.status).toBe(409)
      expect(res.body.message).toContain('already at full capacity')
    })
  })

  describe('Task 5: Rate Limiting & Health check', () => {
    it('allows health check without rate limiting', async () => {
      const res = await request(app).get('/api/health')
      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('ok')
    })
  })

  describe('Floor and Room Management (Chunk 2)', () => {
    let createdFloorId: string

    beforeAll(async () => {
      await Floor.deleteMany({ floorNumber: { $in: [889, 890] } })
      await Room.deleteMany({ roomNo: { $regex: /^(889|890)/ } })
    })

    it('creates a floor and automatically provisions the configured number of actual rooms', async () => {
      const res = await request(app)
        .post('/api/hostel/floors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Floor 889',
          floorNumber: 889,
          wing: 'Wing-B',
          roomCapacity: 4,
        })

      expect(res.status).toBe(201)
      expect(res.body.data.name).toBe('Floor 889')
      expect(res.body.data.wing).toBe('Wing-B')
      createdFloorId = res.body.data._id

      // Verify that 4 actual rooms were provisioned
      const rooms = await Room.find({ floorId: createdFloorId }).sort({ roomNo: 1 })
      expect(rooms).toHaveLength(4)
      expect(rooms[0].roomNo).toBe('88901')
      expect(rooms[0].floorName).toBe('Floor 889')
      expect(rooms[0].type).toBe('Double')
      expect(rooms[0].capacity).toBe(2)
      expect(rooms[0].occupiedBeds).toBe(0)
      expect(rooms[0].status).toBe('Vacant')
      expect(rooms[0].beds).toHaveLength(2)
      expect(rooms[0].beds[0].isVacant).toBe(true)
      expect(rooms[3].roomNo).toBe('88904')
    })

    it('persists floor and rooms across queries (refresh simulation)', async () => {
      const floorRes = await request(app)
        .get('/api/hostel/floors')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(floorRes.status).toBe(200)
      const foundFloor = floorRes.body.data.find((f: any) => f._id === createdFloorId)
      expect(foundFloor).toBeDefined()
      expect(foundFloor.name).toBe('Floor 889')

      const roomRes = await request(app)
        .get('/api/hostel/rooms')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(roomRes.status).toBe(200)
      const floorRooms = roomRes.body.data.filter((r: any) => r.floorId === createdFloorId)
      expect(floorRooms).toHaveLength(4)
    })

    it('edits a floor without creating duplicate rooms and updates rooms floorName', async () => {
      const patchRes = await request(app)
        .patch(`/api/hostel/floors/${createdFloorId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Renamed Floor 889',
          roomCapacity: 6, // target updated
        })

      expect(patchRes.status).toBe(200)
      expect(patchRes.body.data.name).toBe('Renamed Floor 889')
      expect(patchRes.body.data.roomCapacity).toBe(6)

      // Verify room count is still 4 (no duplicate rooms created)
      const rooms = await Room.find({ floorId: createdFloorId })
      expect(rooms).toHaveLength(4)

      // Verify floorName on rooms was synchronized
      expect(rooms[0].floorName).toBe('Renamed Floor 889')
    })

    it('prevents floor deletion when it still contains active rooms (409 Conflict)', async () => {
      const deleteRes = await request(app)
        .delete(`/api/hostel/floors/${createdFloorId}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(deleteRes.status).toBe(409)
      expect(deleteRes.body.message).toContain('Remove or move this floor’s rooms before deleting it')
    })
  })

  describe('Allotment Flow (Chunk 3)', () => {
    let testFloorId: string
    let testRoomId: string
    let testStudent1Id: string
    let testStudent2Id: string

    beforeAll(async () => {
      await Floor.deleteMany({ floorNumber: 890 })
      await Room.deleteMany({ roomNo: 'TEST-ALLOT-1' })
      await User.deleteMany({ email: { $in: ['allot1@test-student.hostelops.edu', 'allot2@test-student.hostelops.edu'] } })

      const floor = await Floor.create({
        name: 'Test Floor 890',
        floorNumber: 890,
        wing: 'Wing-A',
        roomCapacity: 2,
      })
      testFloorId = floor._id.toString()

      const room = await Room.create({
        roomNo: 'TEST-ALLOT-1',
        floorId: floor._id,
        floorName: 'Test Floor 890',
        type: 'Double',
        capacity: 2,
        occupiedBeds: 0,
        rent: 12000,
        status: 'Vacant',
        beds: [
          { bedNo: 'Bed 01', isVacant: true },
          { bedNo: 'Bed 02', isVacant: true },
        ],
      })
      testRoomId = room._id.toString()

      const s1 = await User.create({
        name: 'Allot Student One',
        email: 'allot1@test-student.hostelops.edu',
        passwordHash: 'hashed',
        role: 'student',
        status: 'Pending',
      })
      testStudent1Id = s1._id.toString()

      const s2 = await User.create({
        name: 'Allot Student Two',
        email: 'allot2@test-student.hostelops.edu',
        passwordHash: 'hashed',
        role: 'student',
        status: 'Pending',
      })
      testStudent2Id = s2._id.toString()
    })

    afterAll(async () => {
      await Allotment.deleteMany({ roomId: testRoomId })
      await Room.deleteMany({ roomNo: 'TEST-ALLOT-1' })
      await Floor.deleteMany({ _id: testFloorId })
      await User.deleteMany({ _id: { $in: [testStudent1Id, testStudent2Id] } })
    })

    it('allots a vacant bed to a student and updates room/user state', async () => {
      const res = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          studentId: testStudent1Id,
          roomId: testRoomId,
          bedNo: 'Bed 01',
        })

      expect(res.status).toBe(201)
      expect(res.body.data.bedNo).toBe('Bed 01')

      const updatedUser = await User.findById(testStudent1Id)
      expect(updatedUser?.roomId?.toString()).toBe(testRoomId)
      expect(updatedUser?.bedNo).toBe('Bed 01')
      expect(updatedUser?.status).toBe('Active')

      const updatedRoom = await Room.findById(testRoomId)
      expect(updatedRoom?.occupiedBeds).toBe(1)
      expect(updatedRoom?.status).toBe('Booked')
    })

    it('rejects duplicate allotment for an already-allotted student with 409', async () => {
      const res = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          studentId: testStudent1Id,
          roomId: testRoomId,
          bedNo: 'Bed 02',
        })

      expect(res.status).toBe(409)
      expect(res.body.message).toContain('already has an active room allotment')
    })

    it('rejects allotment to a non-vacant bed with 400', async () => {
      const res = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          studentId: testStudent2Id,
          roomId: testRoomId,
          bedNo: 'Bed 01',
        })

      expect(res.status).toBe(400)
      expect(res.body.message).toContain('Selected bed is not vacant')
    })
  })

  describe('Billing Module (Chunk 4)', () => {
    let activeStudentId: string
    let createdBillId: string
    let initialRevisionId: string

    beforeAll(async () => {
      await Bill.deleteMany({ month: 'Chunk4-Test-Month' })
      await User.deleteMany({ email: 'billing.student@test-student.hostelops.edu' })

      const activeStudent = await User.create({
        name: 'Billing Test Student',
        email: 'billing.student@test-student.hostelops.edu',
        passwordHash: 'hashed',
        role: 'student',
        status: 'Active',
      })
      activeStudentId = activeStudent._id.toString()
    })

    afterAll(async () => {
      await Bill.deleteMany({ month: 'Chunk4-Test-Month' })
      await User.deleteMany({ _id: activeStudentId })
    })

    it('generates bills for active students and returns them in GET /api/billing', async () => {
      const genRes = await request(app)
        .post('/api/billing/generate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          month: 'Chunk4-Test-Month',
          defaultItems: [
            { name: 'Hostel Rent', amount: 12000, category: 'Rent' },
            { name: 'Mess Dining', amount: 3800, category: 'Mess' },
          ],
        })

      expect(genRes.status).toBe(201)
      expect(Array.isArray(genRes.body.data)).toBe(true)
      const myBill = genRes.body.data.find((b: any) => b.studentId === activeStudentId)
      expect(myBill).toBeDefined()
      expect(myBill.totalAmount).toBe(15800)
      expect(myBill.status).toBe('Pending')
      createdBillId = myBill._id
      initialRevisionId = myBill.revisions[0].revisionId

      const listRes = await request(app)
        .get('/api/billing')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(listRes.status).toBe(200)
      const found = listRes.body.data.find((b: any) => b._id === createdBillId)
      expect(found).toBeDefined()
      expect(found.studentName).toBe('Billing Test Student')
    })

    it('denies non-admin bill generation with 403', async () => {
      const res = await request(app)
        .post('/api/billing/generate')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ month: 'Chunk4-Test-Month' })

      expect(res.status).toBe(403)
    })

    it('adjusts bill items, updates status, and persists across GET /api/billing/:id', async () => {
      const patchRes = await request(app)
        .patch(`/api/billing/${createdBillId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          items: [
            { name: 'Hostel Rent', amount: 12000, category: 'Rent' },
            { name: 'Mess Dining', amount: 3800, category: 'Mess' },
            { name: 'Late Fine', amount: 500, category: 'Fine' },
          ],
          reason: 'Late payment fine',
          type: 'Fine',
          status: 'Overdue',
        })

      expect(patchRes.status).toBe(200)
      expect(patchRes.body.data.totalAmount).toBe(16300)
      expect(patchRes.body.data.status).toBe('Overdue')
      expect(patchRes.body.data.revisions.length).toBeGreaterThanOrEqual(2)

      const detailRes = await request(app)
        .get(`/api/billing/${createdBillId}`)
        .set('Authorization', `Bearer ${adminToken}`)
      expect(detailRes.status).toBe(200)
      expect(detailRes.body.data.totalAmount).toBe(16300)
      expect(detailRes.body.data.status).toBe('Overdue')
    })

    it('rolls back bill to a previous revision snapshot', async () => {
      const rbRes = await request(app)
        .post(`/api/billing/${createdBillId}/rollback`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ revisionId: initialRevisionId })

      expect(rbRes.status).toBe(200)
      expect(rbRes.body.data.totalAmount).toBe(15800)
      expect(rbRes.body.data.items).toHaveLength(2)
    })
  })

  describe('Admin Profile & Settings Module (Chunk 5)', () => {
    it('returns authenticated user profile scoped to req.user.id from GET /api/auth/me', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(200)
      expect(res.body.user.id).toBe(adminUserId)
      expect(res.body.user.email).toBe('test.admin@hostelops.edu')
      expect(res.body.user.role).toBe('admin')
      expect(res.body.user).toHaveProperty('phone')
    })

    it('updates only the authenticated user profile via PATCH /api/auth/me and persists it', async () => {
      const patchRes = await request(app)
        .patch('/api/auth/me')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test Admin Updated', phone: '+92 300 9999999' })

      expect(patchRes.status).toBe(200)
      expect(patchRes.body.user.name).toBe('Test Admin Updated')
      expect(patchRes.body.user.phone).toBe('+92 300 9999999')

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(meRes.status).toBe(200)
      expect(meRes.body.user.name).toBe('Test Admin Updated')
      expect(meRes.body.user.phone).toBe('+92 300 9999999')

      // Restore original test admin name
      await request(app)
        .patch('/api/auth/me')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test Admin', phone: '' })
    })

    it('persists and returns student avatar via PATCH /api/auth/me and GET /api/auth/me', async () => {
      const sampleAvatar = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
      const patchRes = await request(app)
        .patch('/api/auth/me')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ avatar: sampleAvatar })

      expect(patchRes.status).toBe(200)
      expect(patchRes.body.user.avatar).toBe(sampleAvatar)

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${studentToken}`)
      expect(meRes.status).toBe(200)
      expect(meRes.body.user.avatar).toBe(sampleAvatar)

      // Clear avatar
      await request(app)
        .patch('/api/auth/me')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ avatar: '' })
    })

    it('denies non-admin access to GET and PUT /api/settings with 403', async () => {
      const getRes = await request(app)
        .get('/api/settings')
        .set('Authorization', `Bearer ${studentToken}`)
      expect(getRes.status).toBe(403)

      const putRes = await request(app)
        .put('/api/settings')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ hostelName: 'Hacked Hostel' })
      expect(putRes.status).toBe(403)
    })

    it('allows admin to read and update settings via GET/PUT /api/settings with persistence', async () => {
      const initialRes = await request(app)
        .get('/api/settings')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(initialRes.status).toBe(200)
      const prevName = initialRes.body.data.hostelName

      const updateRes = await request(app)
        .put('/api/settings')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          hostelName: 'HostelOps Test Persistence',
          dueDay: 15,
          lateFeePercent: 7,
          graceDays: 4,
          messRate: 5500,
          feeRates: { Single: 19000, Double: 13000, Triple: 9500 },
        })
      expect(updateRes.status).toBe(200)
      expect(updateRes.body.data.hostelName).toBe('HostelOps Test Persistence')
      expect(updateRes.body.data.dueDay).toBe(15)
      expect(updateRes.body.data.messRate).toBe(5500)

      const reloadRes = await request(app)
        .get('/api/settings')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(reloadRes.status).toBe(200)
      expect(reloadRes.body.data.hostelName).toBe('HostelOps Test Persistence')
      expect(reloadRes.body.data.dueDay).toBe(15)

      // Restore original hostelName
      await request(app)
        .put('/api/settings')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ hostelName: prevName })
    })
  })

  describe('Student Deletion & Room Release (Task 11)', () => {
    let testFloorId: string

    beforeAll(async () => {
      await Floor.deleteMany({ floorNumber: 891 })
      await Room.deleteMany({ roomNo: { $regex: /^DEL-TEST-/ } })
      await User.deleteMany({ email: /@del-test\.hostelops\.edu$/ })

      const floor = await Floor.create({
        name: 'Delete Test Floor 891',
        floorNumber: 891,
        wing: 'Wing-A',
        roomCapacity: 5,
      })
      testFloorId = floor._id.toString()
    })

    afterAll(async () => {
      await Room.deleteMany({ roomNo: { $regex: /^DEL-TEST-/ } })
      await Floor.deleteMany({ _id: testFloorId })
      await User.deleteMany({ email: /@del-test\.hostelops\.edu$/ })
      await Bill.deleteMany({ month: 'Del-Test-Month' })
      await RoomRequest.deleteMany({ remarks: 'Del-Test-Req' })
      await AuditLog.deleteMany({ action: 'STUDENT_DELETED', 'before.email': /@del-test\.hostelops\.edu$/ })
    })

    it('TEST 1: deletes a student with no room and creates an AuditLog entry', async () => {
      const s = await User.create({
        name: 'No Room Student',
        email: 'noroom@del-test.hostelops.edu',
        passwordHash: 'hashed',
        role: 'student',
        status: 'Active',
      })
      await Notification.create({
        userId: s._id,
        title: 'Welcome',
        message: 'Test',
      })

      const res = await request(app)
        .delete(`/api/hostel/students/${s._id}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.deletedStudentId).toBe(s._id.toString())
      expect(await User.findById(s._id)).toBeNull()
      expect(await Notification.countDocuments({ userId: s._id })).toBe(0)

      const audit = await AuditLog.findOne({ action: 'STUDENT_DELETED', entityId: s._id.toString() })
      expect(audit).not.toBeNull()
      expect((audit as any).before.email).toBe('noroom@del-test.hostelops.edu')
    })

    it('TEST 2: deletes one student in a double room, releasing only their bed and keeping the other occupied', async () => {
      const sA = await User.create({
        name: 'Double A',
        email: 'doublea@del-test.hostelops.edu',
        passwordHash: 'hashed',
        role: 'student',
        status: 'Active',
        bedNo: 'Bed 01',
      })
      const sB = await User.create({
        name: 'Double B',
        email: 'doubleb@del-test.hostelops.edu',
        passwordHash: 'hashed',
        role: 'student',
        status: 'Active',
        bedNo: 'Bed 02',
      })
      const room = await Room.create({
        roomNo: 'DEL-TEST-DBL',
        floorId: testFloorId,
        floorName: 'Delete Test Floor 891',
        type: 'Double',
        rent: 12000,
        capacity: 2,
        occupiedBeds: 2,
        status: 'Occupied',
        beds: [
          { bedNo: 'Bed 01', isVacant: false, studentId: sA._id },
          { bedNo: 'Bed 02', isVacant: false, studentId: sB._id },
        ],
      })
      await User.updateMany({ _id: { $in: [sA._id, sB._id] } }, { roomId: room._id })
      await Allotment.create([
        { studentId: sA._id, roomId: room._id, roomNo: room.roomNo, bedNo: 'Bed 01', status: 'Active' },
        { studentId: sB._id, roomId: room._id, roomNo: room.roomNo, bedNo: 'Bed 02', status: 'Active' },
      ])

      const res = await request(app)
        .delete(`/api/hostel/students/${sA._id}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.releasedRoomNo).toBe('DEL-TEST-DBL')
      expect(res.body.data.releasedBedNo).toBe('Bed 01')

      const updatedRoom = await Room.findById(room._id)
      expect(updatedRoom?.occupiedBeds).toBe(1)
      expect(updatedRoom?.status).toBe('Booked')
      expect(updatedRoom?.beds[0].isVacant).toBe(true)
      expect(updatedRoom?.beds[0].studentId).toBeNull()
      expect(updatedRoom?.beds[1].isVacant).toBe(false)
      expect(updatedRoom?.beds[1].studentId?.toString()).toBe(sB._id.toString())

      const sBAllot = await Allotment.findOne({ studentId: sB._id, status: 'Active' })
      expect(sBAllot).not.toBeNull()
    })

    it('TEST 3: deletes the only student in a room, marking all beds vacant and room status Vacant', async () => {
      const s = await User.create({
        name: 'Single Occupant',
        email: 'single@del-test.hostelops.edu',
        passwordHash: 'hashed',
        role: 'student',
        status: 'Active',
        bedNo: 'Bed 01',
      })
      const room = await Room.create({
        roomNo: 'DEL-TEST-SGL',
        floorId: testFloorId,
        floorName: 'Delete Test Floor 891',
        type: 'Single',
        rent: 18000,
        capacity: 1,
        occupiedBeds: 1,
        status: 'Occupied',
        beds: [{ bedNo: 'Bed 01', isVacant: false, studentId: s._id }],
      })
      await User.findByIdAndUpdate(s._id, { roomId: room._id })

      const res = await request(app)
        .delete(`/api/hostel/students/${s._id}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(200)
      const updatedRoom = await Room.findById(room._id)
      expect(updatedRoom?.occupiedBeds).toBe(0)
      expect(updatedRoom?.status).toBe('Vacant')
      expect(updatedRoom?.beds[0].isVacant).toBe(true)
    })

    it('TEST 4: deletes one student from a triple room with two other occupants', async () => {
      const s1 = await User.create({ name: 'T1', email: 't1@del-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active', bedNo: 'Bed 01' })
      const s2 = await User.create({ name: 'T2', email: 't2@del-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active', bedNo: 'Bed 02' })
      const s3 = await User.create({ name: 'T3', email: 't3@del-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active', bedNo: 'Bed 03' })
      const room = await Room.create({
        roomNo: 'DEL-TEST-TRP',
        floorId: testFloorId,
        floorName: 'Delete Test Floor 891',
        type: 'Triple',
        rent: 9000,
        capacity: 3,
        occupiedBeds: 3,
        status: 'Occupied',
        beds: [
          { bedNo: 'Bed 01', isVacant: false, studentId: s1._id },
          { bedNo: 'Bed 02', isVacant: false, studentId: s2._id },
          { bedNo: 'Bed 03', isVacant: false, studentId: s3._id },
        ],
      })
      await User.updateMany({ _id: { $in: [s1._id, s2._id, s3._id] } }, { roomId: room._id })

      const res = await request(app)
        .delete(`/api/hostel/students/${s2._id}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.releasedBedNo).toBe('Bed 02')

      const updatedRoom = await Room.findById(room._id)
      expect(updatedRoom?.occupiedBeds).toBe(2)
      expect(updatedRoom?.status).toBe('Booked')
      expect(updatedRoom?.beds[0].isVacant).toBe(false)
      expect(updatedRoom?.beds[1].isVacant).toBe(true)
      expect(updatedRoom?.beds[2].isVacant).toBe(false)
    })

    it('TEST 5: cancels pending room requests for the deleted student without touching others', async () => {
      const s1 = await User.create({ name: 'Req1', email: 'req1@del-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Pending' })
      const s2 = await User.create({ name: 'Req2', email: 'req2@del-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Pending' })

      const r1 = await RoomRequest.create({ studentId: s1._id, studentName: s1.name, roomTypePref: 'Double', remarks: 'Del-Test-Req', status: 'Pending' })
      const r2 = await RoomRequest.create({ studentId: s2._id, studentName: s2.name, roomTypePref: 'Double', remarks: 'Del-Test-Req', status: 'Pending' })

      const res = await request(app)
        .delete(`/api/hostel/students/${s1._id}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.cancelledRequests).toBe(1)
      expect((await RoomRequest.findById(r1._id))?.status).toBe('Cancelled')
      expect((await RoomRequest.findById(r2._id))?.status).toBe('Pending')
    })

    it('TEST 6 & TEST 12: archives Paid, Pending, Overdue bills, excludes them from active billing, and leaves other students intact', async () => {
      const sDel = await User.create({ name: 'Bill Del', email: 'bdel@del-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active' })
      const sKeep = await User.create({ name: 'Bill Keep', email: 'bkeep@del-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active' })

      await Bill.create([
        { studentId: sDel._id, studentName: sDel.name, month: 'Del-Test-Month', totalAmount: 10000, dueDate: new Date(), status: 'Paid' },
        { studentId: sDel._id, studentName: sDel.name, month: 'Del-Test-Month', totalAmount: 12000, dueDate: new Date(), status: 'Pending' },
        { studentId: sDel._id, studentName: sDel.name, month: 'Del-Test-Month', totalAmount: 14000, dueDate: new Date(), status: 'Overdue' },
        { studentId: sKeep._id, studentName: sKeep.name, month: 'Del-Test-Month', totalAmount: 15000, dueDate: new Date(), status: 'Pending' },
      ])

      await Complaint.create({
        studentId: sDel._id,
        studentName: sDel.name,
        category: 'Plumbing',
        title: 'Leak',
        description: 'Tap leaking',
        status: 'Open',
      })

      const res = await request(app)
        .delete(`/api/hostel/students/${sDel._id}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(200)
      expect(res.body.data.archivedBills).toBe(3)
      expect(res.body.data.closedComplaints).toBe(1)

      // Active billing API must exclude deleted student's archived bills, while keeping sKeep's bill
      const activeRes = await request(app)
        .get('/api/billing')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(activeRes.status).toBe(200)
      const delInActive = activeRes.body.data.filter((b: any) => b.studentId === sDel._id.toString())
      const keepInActive = activeRes.body.data.filter((b: any) => b.studentId === sKeep._id.toString())
      expect(delInActive).toHaveLength(0)
      expect(keepInActive).toHaveLength(1)

      // Archived bills remain preserved for admin audit when includeArchived=true
      const archivedRes = await request(app)
        .get('/api/billing?includeArchived=true')
        .set('Authorization', `Bearer ${adminToken}`)
      const delArchived = archivedRes.body.data.filter((b: any) => b.studentId === sDel._id.toString())
      expect(delArchived).toHaveLength(3)
      expect(delArchived.every((b: any) => b.status === 'Archived' && b.archived === true)).toBe(true)
    })

    it('TEST 7: rejects attempting to delete an Admin account with 403', async () => {
      const otherAdmin = await User.create({
        name: 'Privileged Account',
        email: 'otheradmin@del-test.hostelops.edu',
        passwordHash: 'h',
        role: 'admin',
        status: 'Active',
      })
      const res = await request(app)
        .delete(`/api/hostel/students/${otherAdmin._id}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(403)
      expect(await User.findById(otherAdmin._id)).not.toBeNull()

      const selfRes = await request(app)
        .delete(`/api/hostel/students/${adminUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
      expect(selfRes.status).toBe(403)
    })

    it('TEST 8: rejects deletion as a non-admin user with HTTP 403', async () => {
      const res = await request(app)
        .delete(`/api/hostel/students/${studentUserId}`)
        .set('Authorization', `Bearer ${studentToken}`)

      expect(res.status).toBe(403)
    })

    it('TEST 9: rejects deletion with an invalid student ID with HTTP 400', async () => {
      const res = await request(app)
        .delete('/api/hostel/students/not-a-valid-object-id')
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(400)
    })

    it('TEST 10: returns HTTP 404 when deleting a non-existent student', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString()
      const res = await request(app)
        .delete(`/api/hostel/students/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(res.status).toBe(404)
    })

    it('TEST 11: rolls back the entire transaction when a mid-transaction failure occurs', async () => {
      const s = await User.create({
        name: 'Rollback Student',
        email: 'rollback@del-test.hostelops.edu',
        passwordHash: 'h',
        role: 'student',
        status: 'Active',
        bedNo: 'Bed 01',
      })
      const room = await Room.create({
        roomNo: 'DEL-TEST-RB',
        floorId: testFloorId,
        floorName: 'Delete Test Floor 891',
        type: 'Single',
        rent: 18000,
        capacity: 1,
        occupiedBeds: 1,
        status: 'Occupied',
        beds: [{ bedNo: 'Bed 01', isVacant: false, studentId: s._id }],
      })
      await User.findByIdAndUpdate(s._id, { roomId: room._id })

      await expect(
        deleteStudentTransactionally(s._id.toString(), adminUserId, {
          beforeCommit: async () => {
            throw new Error('Simulated mid-transaction failure')
          },
        }),
      ).rejects.toThrow('Simulated mid-transaction failure')

      // Student and Room must remain completely unchanged
      expect(await User.findById(s._id)).not.toBeNull()
      const unchangedRoom = await Room.findById(room._id)
      expect(unchangedRoom?.occupiedBeds).toBe(1)
      expect(unchangedRoom?.status).toBe('Occupied')
      expect(unchangedRoom?.beds[0].isVacant).toBe(false)
    })
  })

  describe('Feature: Room Preferences, Alternative Room Offers & Shared Rooms', () => {
    let prefFloor1Id: string
    let prefFloor2Id: string

    beforeAll(async () => {
      await Floor.deleteMany({ floorNumber: { $in: [892, 893] } })
      await Room.deleteMany({ roomNo: { $regex: /^PREF-/ } })
      await User.deleteMany({ email: /@pref-test\.hostelops\.edu$/ })

      const f1 = await Floor.create({
        floorNumber: 892,
        name: 'Ground Floor',
        wing: 'Wing-P',
        roomCapacity: 5,
      })
      const f2 = await Floor.create({
        floorNumber: 893,
        name: 'First Floor',
        wing: 'Wing-P',
        roomCapacity: 5,
      })
      prefFloor1Id = f1._id.toString()
      prefFloor2Id = f2._id.toString()
    })

    afterAll(async () => {
      const prefUsers = await User.find({ email: /@pref-test\.hostelops\.edu$/ }).select('_id').lean()
      const prefUserIds = prefUsers.map((u) => u._id)
      await RoomOffer.deleteMany({ studentId: { $in: prefUserIds } })
      await Allotment.deleteMany({ studentId: { $in: prefUserIds } })
      await RoomRequest.deleteMany({ studentId: { $in: prefUserIds } })
      await Notification.deleteMany({ userId: { $in: prefUserIds } })
      await Room.deleteMany({ roomNo: { $regex: /^PREF-/ } })
      await Floor.deleteMany({ floorNumber: { $in: [892, 893] } })
      await User.deleteMany({ email: /@pref-test\.hostelops\.edu$/ })
    })

    it('validates roomType and preferred floor on student registration', async () => {
      const validCases = [
        { email: 'reg1@pref-test.hostelops.edu', roomType: 'Single', floorPref: 'Ground Floor' },
        { email: 'reg2@pref-test.hostelops.edu', roomType: 'Double', floorPref: 'First Floor' },
        { email: 'reg3@pref-test.hostelops.edu', roomType: 'Triple', floorPref: 'Second Floor' },
      ]

      for (const tc of validCases) {
        const res = await request(app).post('/api/auth/register').send({
          name: 'Reg Student',
          email: tc.email,
          password: 'Password123!',
          phone: '03001234567',
          rollNo: `R-${tc.roomType}`,
          department: 'Computer Science',
          roomType: tc.roomType,
          floorPref: tc.floorPref,
        })
        expect(res.status).toBe(201)
        const reqDoc = await RoomRequest.findOne({ studentId: res.body.user.id }).lean()
        expect(reqDoc?.roomTypePref).toBe(tc.roomType)
        expect(reqDoc?.floorPref).toBe(tc.floorPref)
      }

      // Invalid floor
      const invalidFloor = await request(app).post('/api/auth/register').send({
        name: 'Bad Floor',
        email: 'badfloor@pref-test.hostelops.edu',
        password: 'Password123!',
        roomType: 'Double',
        floorPref: 'Roof',
      })
      expect(invalidFloor.status).toBe(400)

      // Missing floor
      const missingFloor = await request(app).post('/api/auth/register').send({
        name: 'No Floor',
        email: 'nofloor@pref-test.hostelops.edu',
        password: 'Password123!',
        roomType: 'Double',
      })
      expect(missingFloor.status).toBe(400)

      // Missing roomType
      const missingType = await request(app).post('/api/auth/register').send({
        name: 'No Type',
        email: 'notype@pref-test.hostelops.edu',
        password: 'Password123!',
        floorPref: 'Ground Floor',
      })
      expect(missingType.status).toBe(400)
    })

    it('supports shared Triple room allocation, blocks full/maintenance rooms, and returns roommates', async () => {
      const tripleRoom = await Room.create({
        roomNo: 'PREF-TRP-1',
        floorId: prefFloor1Id,
        floorName: 'Ground Floor',
        type: 'Triple',
        rent: 9000,
        capacity: 3,
        occupiedBeds: 0,
        status: 'Vacant',
        beds: [
          { bedNo: 'Bed 01', isVacant: true, studentId: null },
          { bedNo: 'Bed 02', isVacant: true, studentId: null },
          { bedNo: 'Bed 03', isVacant: true, studentId: null },
        ],
      })

      const maintRoom = await Room.create({
        roomNo: 'PREF-MNT-1',
        floorId: prefFloor1Id,
        floorName: 'Ground Floor',
        type: 'Single',
        rent: 18000,
        capacity: 1,
        occupiedBeds: 0,
        status: 'Maintenance',
        beds: [{ bedNo: 'Bed 01', isVacant: true, studentId: null }],
      })

      const [s1, s2, s3, s4] = await User.create([
        { name: 'Shared One', email: 'sh1@pref-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active' },
        { name: 'Shared Two', email: 'sh2@pref-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active' },
        { name: 'Shared Three', email: 'sh3@pref-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active' },
        { name: 'Shared Four', email: 'sh4@pref-test.hostelops.edu', passwordHash: 'h', role: 'student', status: 'Active' },
      ])

      // 1st student
      const a1 = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ studentId: s1._id, roomId: tripleRoom._id, bedNo: 'Bed 01' })
      expect(a1.status).toBe(201)

      let rCheck = await Room.findById(tripleRoom._id)
      expect(rCheck?.occupiedBeds).toBe(1)
      expect(rCheck?.status).toBe('Booked')

      // Same bed rejected
      const dupBed = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ studentId: s2._id, roomId: tripleRoom._id, bedNo: 'Bed 01' })
      expect(dupBed.status).toBe(400)

      // 2nd student
      const a2 = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ studentId: s2._id, roomId: tripleRoom._id, bedNo: 'Bed 02' })
      expect(a2.status).toBe(201)

      // Available rooms includes partially occupied Triple room, excludes Maintenance
      const availRes = await request(app)
        .get('/api/hostel/rooms/available')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(availRes.status).toBe(200)
      expect(availRes.body.data.some((r: any) => r.roomNo === 'PREF-TRP-1')).toBe(true)
      expect(availRes.body.data.some((r: any) => r.roomNo === 'PREF-MNT-1')).toBe(false)

      // Maintenance room allotment blocked
      const maintRes = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ studentId: s4._id, roomId: maintRoom._id, bedNo: 'Bed 01' })
      expect(maintRes.status).toBe(400)

      // 3rd student fills Triple room
      const a3 = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ studentId: s3._id, roomId: tripleRoom._id, bedNo: 'Bed 03' })
      expect(a3.status).toBe(201)

      rCheck = await Room.findById(tripleRoom._id)
      expect(rCheck?.occupiedBeds).toBe(3)
      expect(rCheck?.status).toBe('Occupied')

      // 4th student rejected
      const a4 = await request(app)
        .post('/api/hostel/allotments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ studentId: s4._id, roomId: tripleRoom._id, bedNo: 'Bed 01' })
      expect(a4.status).toBe(409)

      // Roommates endpoint for s1 returns s2 & s3, excludes self
      const s1Token = jwt.sign({ role: 'student' }, env.accessSecret, { subject: s1._id.toString(), expiresIn: '1h' })
      const myRoomRes = await request(app)
        .get('/api/hostel/my-room')
        .set('Authorization', `Bearer ${s1Token}`)
      expect(myRoomRes.status).toBe(200)
      const roommateNames = myRoomRes.body.data.roommates.map((rm: any) => rm.name)
      expect(roommateNames).toContain('Shared Two')
      expect(roommateNames).toContain('Shared Three')
      expect(roommateNames).not.toContain('Shared One')

      // Admin rooms endpoint includes occupant names on beds
      const roomsRes = await request(app)
        .get('/api/hostel/rooms')
        .set('Authorization', `Bearer ${adminToken}`)
      const trp = roomsRes.body.data.find((r: any) => r.roomNo === 'PREF-TRP-1')
      expect(trp.beds[0].studentName).toBe('Shared One')
    })

    it('handles alternative room offers: reject, accept, expiry, and concurrency', async () => {
      const offerRoom = await Room.create({
        roomNo: 'PREF-OFFER-1',
        floorId: prefFloor2Id,
        floorName: 'First Floor',
        type: 'Double',
        rent: 12000,
        capacity: 2,
        occupiedBeds: 0,
        status: 'Vacant',
        beds: [
          { bedNo: 'Bed 01', isVacant: true, studentId: null },
          { bedNo: 'Bed 02', isVacant: true, studentId: null },
        ],
      })

      const stu = await User.create({
        name: 'Offer Student',
        email: 'offer@pref-test.hostelops.edu',
        passwordHash: 'h',
        role: 'student',
        status: 'Active',
      })
      const stuToken = jwt.sign({ role: 'student' }, env.accessSecret, { subject: stu._id.toString(), expiresIn: '1h' })
      const reqDoc = await RoomRequest.create({
        studentId: stu._id,
        studentName: stu.name,
        roomTypePref: 'Double',
        floorPref: 'Ground Floor',
        status: 'Approved',
      })

      // Admin sends offer
      const createRes = await request(app)
        .post('/api/hostel/room-offers')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          requestId: reqDoc._id,
          studentId: stu._id,
          roomId: offerRoom._id,
          bedNo: 'Bed 01',
          message: 'Ground floor full; offering First Floor.',
        })
      expect(createRes.status).toBe(201)
      const offer1Id = createRes.body.data._id

      // Student receives notification
      const notif = await Notification.findOne({ userId: stu._id }).lean()
      expect(notif?.title).toContain('PREF-OFFER-1')

      // Student rejects offer
      const rejectRes = await request(app)
        .post(`/api/hostel/room-offers/${offer1Id}/reject`)
        .set('Authorization', `Bearer ${stuToken}`)
      expect(rejectRes.status).toBe(200)
      expect(rejectRes.body.data.status).toBe('Rejected')
      expect((await User.findById(stu._id))?.roomId).toBeNull()

      // Expired offer cannot be accepted
      const expiredOffer = await RoomOffer.create({
        requestId: reqDoc._id,
        studentId: stu._id,
        studentName: stu.name,
        roomId: offerRoom._id,
        roomNo: offerRoom.roomNo,
        floorName: offerRoom.floorName,
        roomType: 'Double',
        bedNo: 'Bed 01',
        status: 'Pending',
        expiresAt: new Date(Date.now() - 60_000),
      })
      const expRes = await request(app)
        .post(`/api/hostel/room-offers/${expiredOffer._id}/accept`)
        .set('Authorization', `Bearer ${stuToken}`)
      expect(expRes.status).toBe(410)

      // Create new valid offer and test concurrent accept
      const createRes2 = await request(app)
        .post('/api/hostel/room-offers')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          requestId: reqDoc._id,
          studentId: stu._id,
          roomId: offerRoom._id,
          bedNo: 'Bed 01',
        })
      expect(createRes2.status).toBe(201)
      const offer2Id = createRes2.body.data._id

      const [acc1, acc2] = await Promise.all([
        request(app)
          .post(`/api/hostel/room-offers/${offer2Id}/accept`)
          .set('Authorization', `Bearer ${stuToken}`),
        request(app)
          .post(`/api/hostel/room-offers/${offer2Id}/accept`)
          .set('Authorization', `Bearer ${stuToken}`),
      ])

      const statuses = [acc1.status, acc2.status].sort()
      expect(statuses).toEqual([200, 409])

      const updatedStu = await User.findById(stu._id)
      expect(updatedStu?.roomId?.toString()).toBe(offerRoom._id.toString())
      expect(updatedStu?.bedNo).toBe('Bed 01')
    })

    it('creates student complaint, exposes it to admin, and persists admin status updates', async () => {
      const createRes = await request(app)
        .post('/api/complaints')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          title: 'Leaking Pipe in Washroom',
          category: 'Plumbing',
          priority: 'High',
          description: 'Water leaking near sink.',
        })

      expect(createRes.status).toBe(201)
      const cmpId = createRes.body.data._id
      expect(createRes.body.data.status).toBe('Open')

      const adminListRes = await request(app)
        .get('/api/complaints')
        .set('Authorization', `Bearer ${adminToken}`)
      expect(adminListRes.status).toBe(200)
      expect(adminListRes.body.data.some((c: any) => c._id === cmpId)).toBe(true)

      const reviewRes = await request(app)
        .patch(`/api/complaints/${cmpId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'In Review', remark: 'Admin reviewing' })
      expect(reviewRes.status).toBe(200)
      expect(reviewRes.body.data.status).toBe('In Review')

      const patchRes = await request(app)
        .patch(`/api/complaints/${cmpId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'Approved', estimatedCost: 1500, remark: 'Assigned plumber' })
      expect(patchRes.status).toBe(200)
      expect(patchRes.body.data.status).toBe('Approved')
      expect(patchRes.body.data.estimatedCost).toBe(1500)

      const resolveRes = await request(app)
        .patch(`/api/complaints/${cmpId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'Resolved', remark: 'Fixed by plumber' })
      expect(resolveRes.status).toBe(200)
      expect(resolveRes.body.data.status).toBe('Resolved')

      await Complaint.findByIdAndDelete(cmpId)
    })
  })
})

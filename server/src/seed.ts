import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { connectDatabase } from './config/database'
import { User } from './modules/auth/model'
import { Allotment, Floor, Room, RoomRequest } from './modules/hostel/model'
import { ensure75Rooms } from './modules/hostel/seed75Rooms'
import { seedDemoStudentsAndAllocations } from './modules/hostel/seedDemoStudents'
import { Bill } from './modules/billing/model'
import { Payment } from './modules/payments/model'
import { Complaint } from './modules/complaints/model'
import { Notice, Notification } from './modules/notices/model'
import { MessMenu } from './modules/mess/model'
import { AuditLog } from './modules/audit/model'
import { Settings } from './modules/settings/model'

async function seed() {
  await connectDatabase()

  // 1. Settings (Singleton)
  await Settings.findOneAndUpdate(
    { key: 'global' },
    {
      key: 'global',
      hostelName: 'HostelOps Residency',
      feeRates: { Single: 18000, Double: 12000, Triple: 8500 },
      dueDay: 10,
      lateFeePercent: 5,
      graceDays: 3,
      notificationsEnabled: true,
      adminProfile: {
        name: 'Sidra Iqbal',
        email: 'sidraiqbal@gmail.com',
        phone: '+92 300 0000000',
      },
    },
    { upsert: true },
  )

  // 2. Users (Single Admin + Students)
  const adminHash = await bcrypt.hash('gangstar', 12)
  const studentHash = await bcrypt.hash('Student123!', 12)

  // Ensure no other admin account exists in DB
  await User.deleteMany({ role: 'admin', email: { $ne: 'sidraiqbal@gmail.com' } })

  const admin = await User.findOneAndUpdate(
    { email: 'sidraiqbal@gmail.com' },
    {
      name: 'Sidra Iqbal',
      email: 'sidraiqbal@gmail.com',
      passwordHash: adminHash,
      role: 'admin',
      phone: '+92 300 1111111',
      status: 'Active',
    },
    { upsert: true, new: true },
  )

  const student1 = await User.findOneAndUpdate(
    { email: 'ayesha@student.edu' },
    {
      name: 'Ayesha Khan',
      email: 'ayesha@student.edu',
      passwordHash: studentHash,
      role: 'student',
      rollNo: 'CS-2023-014',
      department: 'Computer Science',
      phone: '+92 301 2222222',
      gender: 'Female',
      roomTypePref: 'Double',
      status: 'Active',
    },
    { upsert: true, new: true },
  )

  const student2 = await User.findOneAndUpdate(
    { email: 'ali@student.edu' },
    {
      name: 'Ali Raza',
      email: 'ali@student.edu',
      passwordHash: studentHash,
      role: 'student',
      rollNo: 'EE-2023-042',
      department: 'Electrical Engineering',
      phone: '+92 302 3333333',
      gender: 'Male',
      roomTypePref: 'Single',
      status: 'Active',
    },
    { upsert: true, new: true },
  )

  // 3. Floors & 75 Rooms + Demo Students & Allocations
  await ensure75Rooms()
  await seedDemoStudentsAndAllocations()
  const floor1 = (await Floor.findOne({ floorNumber: 1 }))!
  const floor2 = (await Floor.findOne({ floorNumber: 2 }))!
  const room101 = (await Room.findOne({ roomNo: '106' }))!

  await Room.findOneAndUpdate(
    { roomNo: '201' },
    {
      roomNo: '201',
      floorId: floor2._id,
      floorName: floor2.name,
      type: 'Single',
      rent: 18000,
      capacity: 1,
      occupiedBeds: 0,
      status: 'Vacant',
      facilities: ['WiFi', 'AC', 'Attached Bath'],
      beds: [{ bedNo: '201-A', isVacant: true, studentId: null }],
    },
    { upsert: true, new: true },
  )

  await User.findByIdAndUpdate(student1._id, { roomId: room101._id, bedNo: '101-A' })

  // 4. Allotment
  if ((await Allotment.countDocuments()) === 0) {
    await Allotment.create({
      studentId: student1._id,
      roomId: room101._id,
      roomNo: '101',
      bedNo: '101-A',
      status: 'Active',
      allottedBy: admin._id,
    })
  }

  // 5. RoomRequest
  if ((await RoomRequest.countDocuments()) === 0) {
    await RoomRequest.create({
      studentId: student2._id,
      studentName: student2.name,
      roomTypePref: 'Single',
      floorPref: 'Floor 2',
      remarks: 'Need quiet single room for final year project',
      status: 'Pending',
    })
  }

  // 6. Bills & Payments
  if ((await Bill.countDocuments()) === 0) {
    const bill1 = await Bill.create({
      studentId: student1._id,
      studentName: student1.name,
      month: 'November 2026',
      items: [
        { name: 'Double Room Rent', amount: 12000, category: 'Rent' },
        { name: 'Mess Plan', amount: 6000, category: 'Mess' },
      ],
      totalAmount: 18000,
      dueDate: new Date('2026-11-10'),
      status: 'Paid',
      revisions: [
        {
          revisionId: 'REV-SEED-1',
          type: 'Initial Generation',
          reason: 'Monthly cycle',
          adjustedBy: 'Hostel Admin',
          snapshotItems: [
            { name: 'Double Room Rent', amount: 12000, category: 'Rent' },
            { name: 'Mess Plan', amount: 6000, category: 'Mess' },
          ],
        },
      ],
    })

    await Bill.create({
      studentId: student2._id,
      studentName: student2.name,
      month: 'November 2026',
      items: [{ name: 'Mess Plan', amount: 6000, category: 'Mess' }],
      totalAmount: 6000,
      dueDate: new Date('2026-11-10'),
      status: 'Pending',
      revisions: [],
    })

    await Payment.create({
      billId: bill1._id,
      studentId: student1._id,
      studentName: student1.name,
      amount: 18000,
      method: 'JazzCash',
      receiptNo: 'RCP-2026-0001',
      transactionId: 'TXN-SEED-001',
      status: 'Completed',
    })
  }

  // 7. Complaints
  if ((await Complaint.countDocuments()) === 0) {
    await Complaint.create({
      studentId: student1._id,
      studentName: student1.name,
      roomId: room101._id,
      roomNo: '101',
      category: 'Electrical',
      priority: 'High',
      title: 'Socket sparking near study desk',
      description: 'Wall outlet sparks intermittently when plugging in laptop.',
      estimatedCost: 2500,
      approvalLevel: 'Supervisor',
      status: 'Open',
      history: [{ step: 'Submitted', remark: 'Initial report', by: student1.name }],
    })
  }

  // 8. MessMenu
  await MessMenu.findOneAndUpdate(
    { cycle: '2026-11' },
    {
      cycle: '2026-11',
      days: [
        {
          day: 'Monday',
          breakfast: { dish: 'Paratha & Omelette', items: ['Paratha', 'Egg', 'Tea'], calories: 520, veg: true },
          lunch: { dish: 'Chicken Karahi & Naan', items: ['Karahi', 'Naan', 'Salad'], calories: 740, veg: false },
          dinner: { dish: 'Daal Chawal', items: ['Daal', 'Rice', 'Raita'], calories: 610, veg: true },
        },
      ],
      rates: { breakfast: 180, lunch: 280, dinner: 300, monthlyFlat: 12000 },
    },
    { upsert: true },
  )

  // 9. Notices & Notifications
  if ((await Notice.countDocuments()) === 0) {
    const notice = await Notice.create({
      title: 'Winter Mess Schedule Updated',
      body: 'Dinner timings are shifted to 7:30 PM – 9:30 PM starting Monday.',
      category: 'Mess',
      audience: 'All',
      publishedBy: admin._id,
    })

    await Notification.insertMany([
      {
        userId: student1._id,
        noticeId: notice._id,
        title: notice.title,
        message: notice.body,
        type: 'notice',
      },
      {
        userId: student2._id,
        noticeId: notice._id,
        title: notice.title,
        message: notice.body,
        type: 'notice',
      },
    ])
  }

  // 10. AuditLog
  if ((await AuditLog.countDocuments()) === 0) {
    await AuditLog.create({
      actorId: admin._id,
      actorName: admin.name,
      action: 'SEED_DATABASE',
      entity: 'System',
      entityId: 'global',
      after: { collectionsSeeded: 13 },
    })
  }

  console.info('Seed completed: all 13 MongoDB collections populated.')
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})

import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { connectDatabase } from '../../config/database'
import { User } from '../auth/model'
import { Bill } from '../billing/model'
import { Notification } from '../notices/model'
import { Allotment, Room, RoomOffer, RoomRequest } from './model'

interface DemoStudentSpec {
  name: string
  email: string
  rollNo: string
  department: string
  gender: 'Male' | 'Female'
  phone: string
  roomNo: string | null
  bedIndex?: number
  roomTypePref: 'Single' | 'Double' | 'Triple'
  floorPref?: 'Ground Floor' | 'First Floor' | 'Second Floor'
  pendingRequest?: boolean
}

const DEMO_STUDENTS: DemoStudentSpec[] = [
  // Single Room (1/1 Occupied)
  {
    name: 'Hamza Tariq',
    email: 'hamza.tariq@student.edu',
    rollNo: 'CS-2024-101',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100101',
    roomNo: 'G01',
    bedIndex: 0,
    roomTypePref: 'Single',
  },
  // Double Room (2/2 Occupied)
  {
    name: 'Zainab Fatima',
    email: 'zainab.fatima@student.edu',
    rollNo: 'SE-2024-102',
    department: 'Software Engineering',
    gender: 'Female',
    phone: '+92 300 4100102',
    roomNo: 'G06',
    bedIndex: 0,
    roomTypePref: 'Double',
  },
  {
    name: 'Hira Siddiqui',
    email: 'hira.siddiqui@student.edu',
    rollNo: 'SE-2024-103',
    department: 'Software Engineering',
    gender: 'Female',
    phone: '+92 300 4100103',
    roomNo: 'G06',
    bedIndex: 1,
    roomTypePref: 'Double',
  },
  // Triple Room (3/3 Occupied)
  {
    name: 'Saad Abdullah',
    email: 'saad.abdullah@student.edu',
    rollNo: 'CS-2024-104',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100104',
    roomNo: 'G16',
    bedIndex: 0,
    roomTypePref: 'Triple',
  },
  {
    name: 'Talha Mahmood',
    email: 'talha.mahmood@student.edu',
    rollNo: 'EE-2024-105',
    department: 'Electrical Engineering',
    gender: 'Male',
    phone: '+92 300 4100105',
    roomNo: 'G16',
    bedIndex: 1,
    roomTypePref: 'Triple',
  },
  {
    name: 'Ammar Siddiqui',
    email: 'ammar.siddiqui@student.edu',
    rollNo: 'CS-2024-106',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100106',
    roomNo: 'G16',
    bedIndex: 2,
    roomTypePref: 'Triple',
  },
  // Partially Occupied Double Room (1/2 Booked)
  {
    name: 'Mariam Noor',
    email: 'mariam.noor@student.edu',
    rollNo: 'BBA-2024-107',
    department: 'Business Administration',
    gender: 'Female',
    phone: '+92 300 4100107',
    roomNo: 'G07',
    bedIndex: 0,
    roomTypePref: 'Double',
  },
  // Partially Occupied Triple Room (2/3 Booked)
  {
    name: 'Faisal Qureshi',
    email: 'faisal.qureshi@student.edu',
    rollNo: 'CS-2024-108',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100108',
    roomNo: '118',
    bedIndex: 0,
    roomTypePref: 'Triple',
  },
  {
    name: 'Hassan Raza',
    email: 'hassan.raza@student.edu',
    rollNo: 'SE-2024-109',
    department: 'Software Engineering',
    gender: 'Male',
    phone: '+92 300 4100109',
    roomNo: '118',
    bedIndex: 1,
    roomTypePref: 'Triple',
  },
  // Unallocated student with Pending RoomRequest for testing Approve & Allot
  {
    name: 'Amina Zahid',
    email: 'amina.zahid@student.edu',
    rollNo: 'CS-2024-110',
    department: 'Computer Science',
    gender: 'Female',
    phone: '+92 300 4100110',
    roomNo: null,
    roomTypePref: 'Double',
    floorPref: 'Ground Floor',
    pendingRequest: true,
  },
  // 18 Additional Pakistani/Islamic Students
  {
    name: 'Bilal Ahmed',
    email: 'bilal.ahmed@student.edu',
    rollNo: 'CS-2024-111',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100111',
    roomNo: 'G02',
    bedIndex: 0,
    roomTypePref: 'Single',
  },
  {
    name: 'Usman Farooq',
    email: 'usman.farooq@student.edu',
    rollNo: 'SE-2024-112',
    department: 'Software Engineering',
    gender: 'Male',
    phone: '+92 300 4100112',
    roomNo: 'G03',
    bedIndex: 0,
    roomTypePref: 'Single',
  },
  {
    name: 'Sana Javed',
    email: 'sana.javed@student.edu',
    rollNo: 'BBA-2024-113',
    department: 'Business Administration',
    gender: 'Female',
    phone: '+92 300 4100113',
    roomNo: 'G08',
    bedIndex: 0,
    roomTypePref: 'Double',
  },
  {
    name: 'Iqra Yousuf',
    email: 'iqra.yousuf@student.edu',
    rollNo: 'BBA-2024-114',
    department: 'Business Administration',
    gender: 'Female',
    phone: '+92 300 4100114',
    roomNo: 'G08',
    bedIndex: 1,
    roomTypePref: 'Double',
  },
  {
    name: 'Nadia Imran',
    email: 'nadia.imran@student.edu',
    rollNo: 'CS-2024-115',
    department: 'Computer Science',
    gender: 'Female',
    phone: '+92 300 4100115',
    roomNo: 'G09',
    bedIndex: 0,
    roomTypePref: 'Double',
  },
  {
    name: 'Omar Khalid',
    email: 'omar.khalid@student.edu',
    rollNo: 'EE-2024-116',
    department: 'Electrical Engineering',
    gender: 'Male',
    phone: '+92 300 4100116',
    roomNo: 'G17',
    bedIndex: 0,
    roomTypePref: 'Triple',
  },
  {
    name: 'Zeeshan Haider',
    email: 'zeeshan.haider@student.edu',
    rollNo: 'EE-2024-117',
    department: 'Electrical Engineering',
    gender: 'Male',
    phone: '+92 300 4100117',
    roomNo: 'G17',
    bedIndex: 1,
    roomTypePref: 'Triple',
  },
  {
    name: 'Salman Butt',
    email: 'salman.butt@student.edu',
    rollNo: 'EE-2024-118',
    department: 'Electrical Engineering',
    gender: 'Male',
    phone: '+92 300 4100118',
    roomNo: 'G17',
    bedIndex: 2,
    roomTypePref: 'Triple',
  },
  {
    name: 'Danish Raza',
    email: 'danish.raza@student.edu',
    rollNo: 'CS-2024-119',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100119',
    roomNo: '103',
    bedIndex: 0,
    roomTypePref: 'Single',
  },
  {
    name: 'Mahnoor Malik',
    email: 'mahnoor.malik@student.edu',
    rollNo: 'SE-2024-120',
    department: 'Software Engineering',
    gender: 'Female',
    phone: '+92 300 4100120',
    roomNo: '107',
    bedIndex: 0,
    roomTypePref: 'Double',
  },
  {
    name: 'Areeba Sheikh',
    email: 'areeba.sheikh@student.edu',
    rollNo: 'SE-2024-121',
    department: 'Software Engineering',
    gender: 'Female',
    phone: '+92 300 4100121',
    roomNo: '107',
    bedIndex: 1,
    roomTypePref: 'Double',
  },
  {
    name: 'Asadullah Khan',
    email: 'asadullah.khan@student.edu',
    rollNo: 'CS-2024-122',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100122',
    roomNo: '119',
    bedIndex: 0,
    roomTypePref: 'Triple',
  },
  {
    name: 'Farhan Ali',
    email: 'farhan.ali@student.edu',
    rollNo: 'CS-2024-123',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100123',
    roomNo: '119',
    bedIndex: 1,
    roomTypePref: 'Triple',
  },
  {
    name: 'Taimoor Aslam',
    email: 'taimoor.aslam@student.edu',
    rollNo: 'BBA-2024-124',
    department: 'Business Administration',
    gender: 'Male',
    phone: '+92 300 4100124',
    roomNo: '201',
    bedIndex: 0,
    roomTypePref: 'Single',
  },
  {
    name: 'Laiba Nawaz',
    email: 'laiba.nawaz@student.edu',
    rollNo: 'SE-2024-125',
    department: 'Software Engineering',
    gender: 'Female',
    phone: '+92 300 4100125',
    roomNo: '206',
    bedIndex: 0,
    roomTypePref: 'Double',
  },
  {
    name: 'Huzaifa Butt',
    email: 'huzaifa.butt@student.edu',
    rollNo: 'CS-2024-126',
    department: 'Computer Science',
    gender: 'Male',
    phone: '+92 300 4100126',
    roomNo: null,
    roomTypePref: 'Triple',
    floorPref: 'First Floor',
    pendingRequest: true,
  },
  {
    name: 'Sadia Akram',
    email: 'sadia.akram@student.edu',
    rollNo: 'BBA-2024-127',
    department: 'Business Administration',
    gender: 'Female',
    phone: '+92 300 4100127',
    roomNo: null,
    roomTypePref: 'Double',
    floorPref: 'Second Floor',
    pendingRequest: true,
  },
  {
    name: 'Arslan Iqbal',
    email: 'arslan.iqbal@student.edu',
    rollNo: 'EE-2024-128',
    department: 'Electrical Engineering',
    gender: 'Male',
    phone: '+92 300 4100128',
    roomNo: null,
    roomTypePref: 'Single',
    floorPref: 'Second Floor',
    pendingRequest: true,
  },
]

export async function seedDemoStudentsAndAllocations() {
  // 1. Remove leftover test users ("Student With Room" / "Student Without Room") and their stale links
  const staleUsers = await User.find({
    role: 'student',
    $or: [
      { name: { $in: ['Student With Room', 'Student Without Room'] } },
      { email: /^(withroom|noroom).*@student\.hostelops\.edu$/i },
    ],
  }).lean()

  if (staleUsers.length > 0) {
    const staleIds = staleUsers.map((u) => u._id)
    const affectedRooms = await Room.find({ 'beds.studentId': { $in: staleIds } })
    for (const room of affectedRooms) {
      let changed = false
      for (const bed of room.beds) {
        if (bed.studentId && staleIds.some((id) => id.toString() === bed.studentId?.toString())) {
          bed.isVacant = true
          bed.studentId = null
          changed = true
        }
      }
      if (changed) {
        room.occupiedBeds = room.beds.filter((b) => !b.isVacant).length
        if (room.status !== 'Maintenance') {
          room.status =
            room.occupiedBeds === 0
              ? 'Vacant'
              : room.occupiedBeds >= room.capacity
                ? 'Occupied'
                : 'Booked'
        }
        await room.save()
      }
    }
    await Allotment.deleteMany({ studentId: { $in: staleIds } })
    await RoomRequest.deleteMany({ studentId: { $in: staleIds } })
    await RoomOffer.deleteMany({ studentId: { $in: staleIds } })
    await Bill.deleteMany({ studentId: { $in: staleIds } })
    await Notification.deleteMany({ userId: { $in: staleIds } })
    await User.deleteMany({ _id: { $in: staleIds } })
  }

  const admin = await User.findOne({ role: 'admin' }).select('_id').lean()
  const passwordHash = await bcrypt.hash('Student123!', 12)

  // 2. Upsert demo students and allocate them cleanly without duplicates
  for (const spec of DEMO_STUDENTS) {
    const student = await User.findOneAndUpdate(
      { email: spec.email },
      {
        $setOnInsert: {
          passwordHash,
          role: 'student',
        },
        $set: {
          name: spec.name,
          rollNo: spec.rollNo,
          department: spec.department,
          gender: spec.gender,
          phone: spec.phone,
          roomTypePref: spec.roomTypePref,
          status: 'Active',
        },
      },
      { upsert: true, new: true },
    )

    if (spec.roomNo && spec.bedIndex !== undefined) {
      const room = await Room.findOne({ roomNo: spec.roomNo })
      if (room && room.beds[spec.bedIndex]) {
        const bed = room.beds[spec.bedIndex]
        bed.isVacant = false
        bed.studentId = student._id as any
        room.occupiedBeds = room.beds.filter((b) => !b.isVacant).length
        room.status = room.occupiedBeds >= room.capacity ? 'Occupied' : 'Booked'
        await room.save()

        await User.findByIdAndUpdate(student._id, {
          roomId: room._id,
          bedNo: bed.bedNo,
        })

        const existingAllotment = await Allotment.findOne({
          studentId: student._id,
          status: 'Active',
        })
        if (!existingAllotment) {
          await Allotment.create({
            studentId: student._id,
            roomId: room._id,
            roomNo: room.roomNo,
            bedNo: bed.bedNo,
            allottedBy: admin?._id || null,
            status: 'Active',
          })
        }
      }
    } else if (spec.pendingRequest) {
      const existingReq = await RoomRequest.findOne({
        studentId: student._id,
        status: 'Pending',
      })
      if (!existingReq) {
        await RoomRequest.create({
          studentId: student._id,
          studentName: student.name,
          roomTypePref: spec.roomTypePref,
          floorPref: spec.floorPref || 'Ground Floor',
          remarks: 'Preferring ground floor near main block.',
          status: 'Pending',
        })
      }
    }
  }
}

if (require.main === module) {
  ;(async () => {
    await connectDatabase()
    await seedDemoStudentsAndAllocations()
    const rooms = await Room.find({ occupiedBeds: { $gt: 0 } })
      .select('roomNo floorName type capacity occupiedBeds status')
      .sort({ roomNo: 1 })
      .lean()
    console.log('Occupied/Booked rooms:', JSON.stringify(rooms, null, 2))
    const totalStudents = await User.countDocuments({ role: 'student' })
    console.log('Total students:', totalStudents)
    await mongoose.disconnect()
  })().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}

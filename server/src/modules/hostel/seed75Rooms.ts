import mongoose from 'mongoose'
import { connectDatabase } from '../../config/database'
import { User } from '../auth/model'
import { Allotment, Floor, Room } from './model'

export interface RoomSpec {
  roomNo: string
  floorNumber: number
  floorName: string
  type: 'Single' | 'Double' | 'Triple'
  capacity: number
  rent: number
}

const FLOOR_DEFS = [
  { floorNumber: 0, name: 'Ground Floor', wing: 'Disbuddies Hostel North', roomCapacity: 20, capacity: 40 },
  { floorNumber: 1, name: 'First Floor', wing: 'Disbuddies Hostel North', roomCapacity: 25, capacity: 53 },
  { floorNumber: 2, name: 'Second Floor', wing: 'Disbuddies Hostel North', roomCapacity: 30, capacity: 70 },
]

export function build75RoomSpecs(): RoomSpec[] {
  const specs: RoomSpec[] = []

  // Ground Floor – 20 rooms: 5 Single (7000), 10 Double (4500), 5 Triple (2500)
  for (let i = 1; i <= 5; i++) {
    specs.push({ roomNo: `G${String(i).padStart(2, '0')}`, floorNumber: 0, floorName: 'Ground Floor', type: 'Single', capacity: 1, rent: 7000 })
  }
  for (let i = 6; i <= 15; i++) {
    specs.push({ roomNo: `G${String(i).padStart(2, '0')}`, floorNumber: 0, floorName: 'Ground Floor', type: 'Double', capacity: 2, rent: 4500 })
  }
  for (let i = 16; i <= 20; i++) {
    specs.push({ roomNo: `G${String(i).padStart(2, '0')}`, floorNumber: 0, floorName: 'Ground Floor', type: 'Triple', capacity: 3, rent: 2500 })
  }

  // First Floor – 25 rooms: 5 Single (8000), 12 Double (5500), 8 Triple (3500)
  for (let i = 1; i <= 5; i++) {
    specs.push({ roomNo: `1${String(i).padStart(2, '0')}`, floorNumber: 1, floorName: 'First Floor', type: 'Single', capacity: 1, rent: 8000 })
  }
  for (let i = 6; i <= 17; i++) {
    specs.push({ roomNo: `1${String(i).padStart(2, '0')}`, floorNumber: 1, floorName: 'First Floor', type: 'Double', capacity: 2, rent: 5500 })
  }
  for (let i = 18; i <= 25; i++) {
    specs.push({ roomNo: `1${String(i).padStart(2, '0')}`, floorNumber: 1, floorName: 'First Floor', type: 'Triple', capacity: 3, rent: 3500 })
  }

  // Second Floor – 30 rooms: 5 Single (8500), 10 Double (6000), 15 Triple (3000)
  for (let i = 1; i <= 5; i++) {
    specs.push({ roomNo: `2${String(i).padStart(2, '0')}`, floorNumber: 2, floorName: 'Second Floor', type: 'Single', capacity: 1, rent: 8500 })
  }
  for (let i = 6; i <= 15; i++) {
    specs.push({ roomNo: `2${String(i).padStart(2, '0')}`, floorNumber: 2, floorName: 'Second Floor', type: 'Double', capacity: 2, rent: 6000 })
  }
  for (let i = 16; i <= 30; i++) {
    specs.push({ roomNo: `2${String(i).padStart(2, '0')}`, floorNumber: 2, floorName: 'Second Floor', type: 'Triple', capacity: 3, rent: 3000 })
  }

  return specs
}

function makeBeds(roomNo: string, capacity: number) {
  const letters = ['A', 'B', 'C']
  return Array.from({ length: capacity }, (_, idx) => ({
    bedNo: `${roomNo}-${letters[idx]}`,
    isVacant: true,
    studentId: null,
  }))
}

export async function ensure75Rooms() {
  const floorMap = new Map<number, mongoose.Types.ObjectId>()

  for (const def of FLOOR_DEFS) {
    const floor = await Floor.findOneAndUpdate(
      { floorNumber: def.floorNumber },
      {
        floorNumber: def.floorNumber,
        name: def.name,
        wing: def.wing,
        roomCapacity: def.roomCapacity,
        capacity: def.capacity,
      },
      { upsert: true, new: true },
    )
    floorMap.set(def.floorNumber, floor._id as mongoose.Types.ObjectId)
  }

  // Remove empty non-standard Floor 3 if present
  const floor3 = await Floor.findOne({ floorNumber: 3 }).lean()
  if (floor3) {
    const count3 = await Room.countDocuments({ floorId: floor3._id })
    if (count3 === 0) {
      await Floor.deleteOne({ _id: floor3._id })
    }
  }

  const specs = build75RoomSpecs()

  // Preserve any active occupants from legacy room 101 (Double -> move to 106 Double) before converting 101 to Single
  const legacy101 = await Room.findOne({ roomNo: '101' })
  if (legacy101 && legacy101.type === 'Double' && legacy101.beds.some((b) => !b.isVacant)) {
    const target106 = await Room.findOneAndUpdate(
      { roomNo: '106' },
      {
        $setOnInsert: {
          roomNo: '106',
          floorId: floorMap.get(1),
          floorName: 'First Floor',
          type: 'Double',
          rent: 5500,
          capacity: 2,
          occupiedBeds: 0,
          status: 'Vacant',
          facilities: ['WiFi', 'AC', 'Study Desk'],
          beds: makeBeds('106', 2),
        },
      },
      { upsert: true, new: true },
    )
    const occupied = legacy101.beds.filter((b) => !b.isVacant && b.studentId)
    for (let i = 0; i < occupied.length && i < target106.beds.length; i++) {
      const sid = occupied[i].studentId
      target106.beds[i].isVacant = false
      target106.beds[i].studentId = sid
      await User.findByIdAndUpdate(sid, { roomId: target106._id, bedNo: target106.beds[i].bedNo })
      await Allotment.updateMany(
        { studentId: sid, roomId: legacy101._id, status: 'Active' },
        { $set: { roomId: target106._id, roomNo: '106', bedNo: target106.beds[i].bedNo } },
      )
    }
    target106.occupiedBeds = target106.beds.filter((b) => !b.isVacant).length
    target106.status = target106.occupiedBeds >= target106.capacity ? 'Occupied' : target106.occupiedBeds > 0 ? 'Booked' : 'Vacant'
    await target106.save()

    legacy101.beds = makeBeds('101', 1) as any
    legacy101.occupiedBeds = 0
    legacy101.status = 'Vacant'
    await legacy101.save()
  }

  for (const spec of specs) {
    const floorId = floorMap.get(spec.floorNumber)!
    const existing = await Room.findOne({ roomNo: spec.roomNo })

    if (!existing) {
      await Room.create({
        roomNo: spec.roomNo,
        floorId,
        floorName: spec.floorName,
        type: spec.type,
        rent: spec.rent,
        capacity: spec.capacity,
        occupiedBeds: 0,
        status: 'Vacant',
        facilities: ['WiFi', 'Study Desk'],
        beds: makeBeds(spec.roomNo, spec.capacity),
      })
    } else {
      const hasOccupants = existing.beds.some((b) => !b.isVacant)
      existing.floorId = floorId as any
      existing.floorName = spec.floorName
      existing.rent = spec.rent
      if (!hasOccupants) {
        existing.type = spec.type
        existing.capacity = spec.capacity
        existing.occupiedBeds = 0
        existing.status = 'Vacant'
        existing.beds = makeBeds(spec.roomNo, spec.capacity) as any
      }
      await existing.save()
    }
  }
}

if (require.main === module) {
  ;(async () => {
    await connectDatabase()
    await ensure75Rooms()
    const summary = await Room.aggregate([
      {
        $group: {
          _id: { floor: '$floorName', type: '$type', rent: '$rent', capacity: '$capacity' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.floor': 1, '_id.capacity': 1 } },
    ])
    const total = await Room.countDocuments()
    console.log('Total rooms:', total)
    console.log('Breakdown:', JSON.stringify(summary, null, 2))
    await mongoose.disconnect()
  })().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}

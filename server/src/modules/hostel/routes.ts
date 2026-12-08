import { Router } from 'express'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { authenticate, authorize, type AuthRequest } from '../../middlewares/auth'
import { AppError } from '../../middlewares/errorHandler'
import { User } from '../auth/model'
import { Notification } from '../notices/model'
import { MessPlan, MessSubscription } from '../mess/model'
import { createFirstMonthlyInvoice } from '../billing/firstInvoice'
import { Allotment, Floor, Room, RoomRequest, RoomOffer } from './model'
import { deleteStudentTransactionally } from './studentDeletion'

export const hostelRouter = Router()
hostelRouter.use(authenticate)

// Floors
hostelRouter.get('/floors', async (_req, res, next) => {
  try {
    const floors = await Floor.find().sort({ floorNumber: 1 }).lean()
    res.json({ success: true, data: floors })
  } catch (e) {
    next(e)
  }
})

hostelRouter.post('/floors', authorize('admin'), async (req, res, next) => {
  try {
    const { name, floorNumber, wing, roomCapacity } = req.body
    if (!name || !Number.isInteger(Number(floorNumber)) || Number(roomCapacity) < 1) {
      throw new AppError(400, 'Floor name, number, and room capacity are required.')
    }
    const num = Number(floorNumber)
    const capacityNum = Number(roomCapacity)
    const targetWing = wing || 'Disbuddies Hostel North'

    const floor = await Floor.create({
      name: name.trim(),
      floorNumber: num,
      wing: targetWing,
      roomCapacity: capacityNum,
      capacity: capacityNum * 2,
    })

    // Create configured rooms linked to this floor
    const roomsToInsert = []
    for (let i = 1; i <= capacityNum; i++) {
      let targetRoomNo = `${num}${String(i).padStart(2, '0')}`
      let suffix = 1
      while (await Room.exists({ roomNo: targetRoomNo })) {
        targetRoomNo = `${num}${String(i).padStart(2, '0')}-${suffix++}`
      }

      roomsToInsert.push({
        roomNo: targetRoomNo,
        floorId: floor._id,
        floorName: floor.name,
        type: 'Double',
        rent: 12000,
        capacity: 2,
        occupiedBeds: 0,
        status: 'Vacant',
        facilities: ['WiFi', 'Study Desk'],
        beds: [
          { bedNo: `${targetRoomNo}-A`, isVacant: true, studentId: null },
          { bedNo: `${targetRoomNo}-B`, isVacant: true, studentId: null },
        ],
      })
    }

    if (roomsToInsert.length > 0) {
      await Room.insertMany(roomsToInsert)
    }

    res.status(201).json({ success: true, data: floor })
  } catch (e) {
    next(e)
  }
})

hostelRouter.patch('/floors/:id', authorize('admin'), async (req, res, next) => {
  try {
    const { name, floorNumber, wing, roomCapacity } = req.body
    if (roomCapacity !== undefined && Number(roomCapacity) < 1) {
      throw new AppError(400, 'Room capacity must be at least one.')
    }
    const floor = await Floor.findByIdAndUpdate(
      req.params.id,
      {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(floorNumber !== undefined ? { floorNumber: Number(floorNumber) } : {}),
        ...(wing !== undefined ? { wing } : {}),
        ...(roomCapacity !== undefined ? { roomCapacity: Number(roomCapacity) } : {}),
      },
      { new: true, runValidators: true },
    ).lean()
    if (!floor) throw new AppError(404, 'Floor not found.')

    if (name !== undefined) {
      await Room.updateMany({ floorId: floor._id }, { floorName: name.trim() })
    }

    res.json({ success: true, data: floor })
  } catch (e) {
    next(e)
  }
})

hostelRouter.delete('/floors/:id', authorize('admin'), async (req, res, next) => {
  try {
    const roomCount = await Room.countDocuments({ floorId: req.params.id })
    if (roomCount > 0) throw new AppError(409, 'Remove or move this floor’s rooms before deleting it.')
    const floor = await Floor.findByIdAndDelete(req.params.id).lean()
    if (!floor) throw new AppError(404, 'Floor not found.')
    res.json({ success: true, data: floor })
  } catch (e) {
    next(e)
  }
})

// Helper to enrich room beds with occupant name/rollNo while preserving studentId as ID
function enrichRoomWithOccupants(room: any) {
  const beds = (room.beds || []).map((b: any) => {
    const populated = b.studentId && typeof b.studentId === 'object' && b.studentId._id ? b.studentId : null
    return {
      bedNo: b.bedNo,
      isVacant: b.isVacant,
      studentId: populated ? populated._id.toString() : b.studentId ? b.studentId.toString() : null,
      studentName: populated ? populated.name : null,
      studentRollNo: populated ? populated.rollNo : null,
    }
  })
  return { ...room, beds }
}

// Rooms
hostelRouter.get('/rent-rates', async (_req, res, next) => {
  try {
    const [floors, rooms] = await Promise.all([
      Floor.find().sort({ floorNumber: 1 }).lean(),
      Room.find().select('floorId floorName type capacity rent updatedAt').sort({ updatedAt: -1 }).lean(),
    ])

    const roomTypes = ['Single', 'Double', 'Triple'] as const
    const defaultBeds: Record<(typeof roomTypes)[number], number> = { Single: 1, Double: 2, Triple: 3 }
    const ratesByFloor: Record<string, Record<string, { beds: number; rent: number | null; minRent: number | null; maxRent: number | null }>> = {}

    for (const floor of floors) {
      const floorIdStr = floor._id.toString()
      const floorRooms = rooms.filter(
        (r) => r.floorId?.toString() === floorIdStr || r.floorName === floor.name,
      )
      ratesByFloor[floor.name] = {}
      for (const roomType of roomTypes) {
        const matching = floorRooms.filter((r) => r.type === roomType)
        if (matching.length === 0) {
          ratesByFloor[floor.name][roomType] = {
            beds: defaultBeds[roomType],
            rent: null,
            minRent: null,
            maxRent: null,
          }
        } else {
          const rents = matching.map((r) => Number(r.rent || 0))
          ratesByFloor[floor.name][roomType] = {
            beds: matching[0].capacity || defaultBeds[roomType],
            rent: rents[0],
            minRent: Math.min(...rents),
            maxRent: Math.max(...rents),
          }
        }
      }
    }

    res.json({
      success: true,
      data: {
        floors: floors.map((f) => ({
          id: f._id.toString(),
          name: f.name,
          floorNumber: f.floorNumber,
        })),
        ratesByFloor,
      },
    })
  } catch (e) {
    next(e)
  }
})

hostelRouter.get('/rooms', async (_req, res, next) => {
  try {
    const rooms = await Room.find()
      .populate('beds.studentId', 'name rollNo')
      .sort({ roomNo: 1 })
      .lean()
    res.json({ success: true, data: rooms.map(enrichRoomWithOccupants) })
  } catch (e) {
    next(e)
  }
})

hostelRouter.get('/rooms/available', authorize('admin'), async (req, res, next) => {
  try {
    const { roomType, floorName } = req.query as { roomType?: string; floorName?: string }
    const filter: any = { status: { $ne: 'Maintenance' } }
    if (roomType && ['Single', 'Double', 'Triple'].includes(roomType)) {
      filter.type = roomType
    }
    if (floorName && floorName.trim()) {
      filter.floorName = floorName.trim()
    }
    const rooms = await Room.find(filter)
      .populate('beds.studentId', 'name rollNo')
      .sort({ floorName: 1, roomNo: 1 })
      .lean()

    const available = rooms
      .map(enrichRoomWithOccupants)
      .filter((r) => r.beds.some((b: any) => b.isVacant) && (r.occupiedBeds || 0) < r.capacity)
      .map((r) => ({
        ...r,
        vacantBeds: r.beds.filter((b: any) => b.isVacant),
      }))

    res.json({ success: true, data: available })
  } catch (e) {
    next(e)
  }
})

hostelRouter.post('/rooms', authorize('admin'), async (req, res, next) => {
  try {
    const room = await Room.create(req.body)
    res.status(201).json({ success: true, data: room })
  } catch (e) {
    next(e)
  }
})

hostelRouter.patch('/rooms/:id', authorize('admin'), async (req, res, next) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean()
    if (!room) throw new AppError(404, 'Room not found.')
    res.json({ success: true, data: room })
  } catch (e) {
    next(e)
  }
})

hostelRouter.delete('/rooms/:id', authorize('admin'), async (req, res, next) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id).lean()
    if (!room) throw new AppError(404, 'Room not found.')
    res.json({ success: true, data: room })
  } catch (e) {
    next(e)
  }
})

// Room Requests
hostelRouter.get('/room-requests', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const filter = authUser?.role === 'admin' ? {} : { studentId: authUser?.id }
    const list = await RoomRequest.find(filter).populate('messPlanId', 'name monthlyFee').sort({ createdAt: -1 }).lean()
    res.json({ success: true, data: list })
  } catch (e) {
    next(e)
  }
})

hostelRouter.post('/room-requests', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const user = await User.findById(authUser?.id).lean()
    const billingCategory = req.body.billingCategory || 'Room Only'
    if (!['Room Only', 'Room + Mess'].includes(billingCategory)) {
      throw new AppError(400, 'Select Room Only or Room + Mess.')
    }
    let messPlanId = null
    if (billingCategory === 'Room + Mess') {
      if (!mongoose.Types.ObjectId.isValid(req.body.messPlanId)) {
        throw new AppError(400, 'Select an available mess plan for Room + Mess.')
      }
      const plan = await MessPlan.findById(req.body.messPlanId).lean()
      if (!plan) throw new AppError(400, 'Selected mess plan is not available.')
      messPlanId = plan._id
    }
    const created = await RoomRequest.create({
      ...req.body,
      studentId: authUser?.id,
      studentName: user?.name || req.body.studentName || 'Student',
      billingCategory,
      messPlanId,
    })
    res.status(201).json({ success: true, data: created })
  } catch (e) {
    next(e)
  }
})

hostelRouter.patch('/room-requests/:id', authorize('admin'), async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const { status } = req.body
    if (!status || !['Pending', 'Approved', 'Rejected', 'Cancelled'].includes(status)) {
      throw new AppError(400, 'Invalid status. Must be Pending, Approved, Rejected, or Cancelled.')
    }

    const roomRequest = await RoomRequest.findById(req.params.id)
    if (!roomRequest) throw new AppError(404, 'Room request not found.')

    const student = await User.findById(roomRequest.studentId)
    if (!student) throw new AppError(404, 'Associated student account not found.')

    const session = await mongoose.startSession().catch(() => null)
    let updatedRequest = null

    if (session) {
      try {
        await session.withTransaction(async () => {
          roomRequest.status = status
          roomRequest.reviewedBy = authUser?.id as any
          roomRequest.reviewedAt = new Date()
          await roomRequest.save({ session })

          if (status === 'Approved') {
            student.status = 'Active'
            await student.save({ session })
          } else if (status === 'Rejected') {
            student.status = 'Rejected'
            await student.save({ session })
          }
        })
        updatedRequest = roomRequest.toObject()
      } finally {
        await session.endSession()
      }
    } else {
      // Compensating strategy if transactions are unsupported
      const prevReqStatus = roomRequest.status
      const prevStudentStatus = student.status

      roomRequest.status = status
      roomRequest.reviewedBy = authUser?.id as any
      roomRequest.reviewedAt = new Date()
      await roomRequest.save()

      try {
        if (status === 'Approved') {
          student.status = 'Active'
          await student.save()
        } else if (status === 'Rejected') {
          student.status = 'Rejected'
          await student.save()
        }
      } catch (saveErr) {
        await RoomRequest.findByIdAndUpdate(roomRequest._id, {
          status: prevReqStatus,
          reviewedBy: null,
          reviewedAt: null,
        })
        student.status = prevStudentStatus
        await student.save().catch(() => {})
        throw saveErr
      }
      updatedRequest = roomRequest.toObject()
    }

    if (status === 'Approved') {
      await Notification.create({
        userId: roomRequest.studentId,
        title: `Your ${roomRequest.roomTypePref} room request was approved!`,
        message: 'Your account is now active. You can now log in to the Student Portal.',
        type: 'room',
      }).catch(() => {})
    }

    res.json({ success: true, data: updatedRequest })
  } catch (e) {
    next(e)
  }
})

// Logged-in student's real room & roommates
hostelRouter.get('/my-room', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const user = await User.findById(authUser?.id).select('-passwordHash').lean()
    if (!user) throw new AppError(404, 'User not found.')

    if (!user.roomId) {
      return res.json({ success: true, data: null })
    }

    const room = await Room.findById(user.roomId).lean()
    if (!room) return res.json({ success: true, data: null })

    // Use active Allotment records as source of truth for roommates (excludes cancelled allotments)
    const activeAllotments = await Allotment.find({
      roomId: room._id,
      status: 'Active',
    })
      .populate('studentId', 'name rollNo department bedNo')
      .lean()

    const myAllotment = activeAllotments.find(
      (a: any) => (a.studentId?._id || a.studentId)?.toString() === user._id.toString(),
    )

    const roommates = activeAllotments
      .filter((a: any) => {
        const sid = a.studentId?._id || a.studentId
        return sid && sid.toString() !== user._id.toString() && a.studentId?.name
      })
      .map((a: any) => ({
        id: a.studentId._id,
        name: a.studentId.name,
        rollNo: a.studentId.rollNo,
        department: a.studentId.department,
        bedNo: a.bedNo || a.studentId.bedNo,
      }))

    res.json({
      success: true,
      data: {
        id: room._id,
        number: room.roomNo,
        floor: room.floorName,
        type: room.type,
        rent: room.rent,
        capacity: room.capacity,
        occupiedBeds: room.occupiedBeds || 0,
        bedNo: myAllotment?.bedNo || user.bedNo,
        allottedAt: myAllotment?.allottedAt || null,
        status: room.status,
        facilities: room.facilities || [],
        roommates,
      },
    })
  } catch (e) {
    next(e)
  }
})

// Allotments
hostelRouter.get('/allotments', authorize('admin'), async (_req, res, next) => {
  try {
    const list = await Allotment.find().sort({ createdAt: -1 }).lean()
    res.json({ success: true, data: list })
  } catch (e) {
    next(e)
  }
})

hostelRouter.post('/allotments', authorize('admin'), async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const { studentId, roomId, bedNo, requestId } = req.body
    if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(roomId)) {
      throw new AppError(400, 'Valid studentId and roomId are required.')
    }
    if (!bedNo || typeof bedNo !== 'string') {
      throw new AppError(400, 'bedNo is required.')
    }

    const student = await User.findById(studentId)
    if (!student || student.role !== 'student') throw new AppError(404, 'Student not found.')
    if (student.roomId) throw new AppError(409, 'This student already has an active room allotment.')

    const existingRoom = await Room.findById(roomId)
    if (!existingRoom) throw new AppError(404, 'Room not found.')
    if (existingRoom.status === 'Maintenance') {
      throw new AppError(400, `Room '${existingRoom.roomNo}' is currently under maintenance.`)
    }
    if ((existingRoom.occupiedBeds || 0) >= existingRoom.capacity) {
      throw new AppError(409, `Room '${existingRoom.roomNo}' is already at full capacity.`)
    }

    const session = await mongoose.startSession().catch(() => null)
    let allotment: any = null
    let updatedRoom: any = null

    const executeAllotment = async (sess: mongoose.ClientSession | null) => {
      // Atomically claim the specific vacant bed to prevent race conditions
      const claimedRoom = await Room.findOneAndUpdate(
        {
          _id: roomId,
          status: { $ne: 'Maintenance' },
          beds: { $elemMatch: { bedNo, isVacant: true } },
        },
        {
          $set: {
            'beds.$.isVacant': false,
            'beds.$.studentId': student._id,
          },
        },
        { new: true, ...(sess ? { session: sess } : {}) },
      )

      if (!claimedRoom) {
        throw new AppError(400, 'Selected bed is not vacant.')
      }

      claimedRoom.occupiedBeds = claimedRoom.beds.filter((b) => !b.isVacant).length
      claimedRoom.status = claimedRoom.occupiedBeds >= claimedRoom.capacity ? 'Occupied' : 'Booked'
      await claimedRoom.save(sess ? { session: sess } : undefined)
      updatedRoom = claimedRoom

      await User.findByIdAndUpdate(
        studentId,
        { roomId: claimedRoom._id, bedNo, status: 'Active' },
        sess ? { session: sess } : undefined,
      )

      const created = await Allotment.create(
        [
          {
            studentId,
            roomId: claimedRoom._id,
            roomNo: claimedRoom.roomNo,
            bedNo,
            allottedBy: authUser?.id,
          },
        ],
        sess ? { session: sess } : undefined,
      )
      allotment = created[0]

      if (requestId && mongoose.Types.ObjectId.isValid(requestId)) {
        const linkedRequest = await RoomRequest.findOne({ _id: requestId, studentId }).session(sess || null)
        if (!linkedRequest) throw new AppError(404, 'Linked room request not found.')
        linkedRequest.status = 'Approved'
        linkedRequest.reviewedBy = authUser?.id as any
        linkedRequest.reviewedAt = new Date()
        await linkedRequest.save(sess ? { session: sess } : undefined)

        let subscription: any = null
        if (linkedRequest.billingCategory === 'Room + Mess') {
          const plan = linkedRequest.messPlanId
            ? await MessPlan.findById(linkedRequest.messPlanId).session(sess || null).lean()
            : null
          if (!plan) throw new AppError(409, 'The selected mess plan is no longer available.')
          const existingSubscription = await MessSubscription.findOne({ studentId, status: 'Active' }).session(sess || null)
          if (!existingSubscription) {
            const createdSubscription = await MessSubscription.create(
              [{ studentId, planId: plan._id, planName: plan.name, monthlyFee: plan.monthlyFee, status: 'Active' }],
              sess ? { session: sess } : undefined,
            )
            subscription = createdSubscription[0]
          } else {
            subscription = existingSubscription
          }
        }
        const floor = await Floor.findById(claimedRoom.floorId).session(sess || null).lean()
        await createFirstMonthlyInvoice({
          student,
          room: claimedRoom,
          floorNumber: floor?.floorNumber,
          subscription,
          session: sess,
        })
      }
    }

    if (session) {
      try {
        await session.withTransaction(async () => {
          await executeAllotment(session)
        })
      } finally {
        await session.endSession()
      }
    } else {
      await executeAllotment(null)
    }

    if (updatedRoom) {
      await Notification.create({
        userId: studentId,
        title: `Room ${updatedRoom.roomNo} (Bed ${bedNo}) allotted!`,
        message: `You have been allotted ${updatedRoom.type} Room ${updatedRoom.roomNo} on ${updatedRoom.floorName}.`,
        type: 'room',
      }).catch(() => {})
    }

    res.status(201).json({ success: true, data: allotment })
  } catch (e) {
    next(e)
  }
})

// Alternative Floor Room Offers
hostelRouter.get('/room-offers', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const now = new Date()

    // Auto-expire any stale pending offers
    await RoomOffer.updateMany(
      { status: 'Pending', expiresAt: { $lte: now } },
      { $set: { status: 'Expired' } },
    )

    const filter = authUser?.role === 'admin' ? {} : { studentId: authUser?.id }
    const offers = await RoomOffer.find(filter).sort({ createdAt: -1 }).lean()
    res.json({ success: true, data: offers })
  } catch (e) {
    next(e)
  }
})

hostelRouter.post('/room-offers', authorize('admin'), async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const { requestId, studentId, roomId, bedNo, message } = req.body

    if (
      !mongoose.Types.ObjectId.isValid(requestId) ||
      !mongoose.Types.ObjectId.isValid(studentId) ||
      !mongoose.Types.ObjectId.isValid(roomId)
    ) {
      throw new AppError(400, 'Valid requestId, studentId, and roomId are required.')
    }
    if (!bedNo || typeof bedNo !== 'string') {
      throw new AppError(400, 'bedNo is required.')
    }

    const roomRequest = await RoomRequest.findById(requestId)
    if (!roomRequest) throw new AppError(404, 'Room request not found.')
    if (!['Pending', 'Approved'].includes(roomRequest.status)) {
      throw new AppError(400, 'Cannot create an offer for a rejected or cancelled request.')
    }

    const student = await User.findById(studentId)
    if (!student || student.role !== 'student') throw new AppError(404, 'Student not found.')
    if (student.roomId) throw new AppError(409, 'This student already has an active room allotment.')

    const room = await Room.findById(roomId)
    if (!room) throw new AppError(404, 'Room not found.')
    if (room.status === 'Maintenance') {
      throw new AppError(400, `Room '${room.roomNo}' is currently under maintenance.`)
    }
    const bed = room.beds.find((b) => b.bedNo === bedNo)
    if (!bed || !bed.isVacant) {
      throw new AppError(400, 'Selected bed is not vacant.')
    }

    const existingOffer = await RoomOffer.findOne({
      requestId,
      studentId,
      status: 'Pending',
      expiresAt: { $gt: new Date() },
    })
    if (existingOffer) {
      throw new AppError(409, 'A pending room offer already exists for this request.')
    }

    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000)
    const offer = await RoomOffer.create({
      requestId: roomRequest._id,
      studentId: student._id,
      studentName: student.name,
      roomId: room._id,
      roomNo: room.roomNo,
      floorName: room.floorName,
      roomType: room.type,
      bedNo,
      requestedRoomType: roomRequest.roomTypePref,
      requestedFloor: roomRequest.floorPref,
      message: typeof message === 'string' ? message.trim() : '',
      status: 'Pending',
      offeredBy: authUser?.id || null,
      expiresAt,
    })

    await Notification.create({
      userId: student._id,
      title: `Alternative Room Offer: Room ${room.roomNo} (${room.floorName})`,
      message: `Admin offered you ${room.type} Room ${room.roomNo} (Bed ${bedNo}) on ${room.floorName}. Please accept or reject this offer before it expires.`,
      type: 'room',
    }).catch(() => {})

    res.status(201).json({ success: true, data: offer })
  } catch (e) {
    next(e)
  }
})

hostelRouter.post('/room-offers/:id/accept', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const offerId = String(req.params.id)
    if (!mongoose.Types.ObjectId.isValid(offerId)) {
      throw new AppError(400, 'Invalid room offer ID.')
    }

    const offer = await RoomOffer.findById(offerId)
    if (!offer) throw new AppError(404, 'Room offer not found.')
    if (offer.studentId.toString() !== authUser?.id) {
      throw new AppError(403, 'You can only respond to your own room offers.')
    }
    if (offer.status !== 'Pending') {
      throw new AppError(409, `This room offer is already ${offer.status.toLowerCase()}.`)
    }
    if (offer.expiresAt <= new Date()) {
      offer.status = 'Expired'
      await offer.save()
      throw new AppError(410, 'This room offer has expired.')
    }

    const student = await User.findById(offer.studentId)
    if (!student) throw new AppError(404, 'Student account not found.')
    if (student.roomId) {
      throw new AppError(409, 'You already have an active room allotment.')
    }

    const session = await mongoose.startSession().catch(() => null)
    let allotment: any = null

    const executeAccept = async (sess: mongoose.ClientSession | null) => {
      // Atomically claim the offer first so two concurrent accepts of the same offer cannot race
      const claimedOffer = await RoomOffer.findOneAndUpdate(
        { _id: offer._id, status: 'Pending', expiresAt: { $gt: new Date() } },
        { $set: { status: 'Accepted', respondedAt: new Date() } },
        { new: true, ...(sess ? { session: sess } : {}) },
      )
      if (!claimedOffer) {
        throw new AppError(409, 'This room offer is no longer pending or has expired.')
      }

      // Atomically claim the offered bed
      const claimedRoom = await Room.findOneAndUpdate(
        {
          _id: offer.roomId,
          status: { $ne: 'Maintenance' },
          beds: { $elemMatch: { bedNo: offer.bedNo, isVacant: true } },
        },
        {
          $set: {
            'beds.$.isVacant': false,
            'beds.$.studentId': student._id,
          },
        },
        { new: true, ...(sess ? { session: sess } : {}) },
      )
      if (!claimedRoom) {
        throw new AppError(409, 'The offered bed is no longer available.')
      }

      claimedRoom.occupiedBeds = claimedRoom.beds.filter((b) => !b.isVacant).length
      claimedRoom.status = claimedRoom.occupiedBeds >= claimedRoom.capacity ? 'Occupied' : 'Booked'
      await claimedRoom.save(sess ? { session: sess } : undefined)

      await User.findByIdAndUpdate(
        student._id,
        { roomId: claimedRoom._id, bedNo: offer.bedNo, status: 'Active' },
        sess ? { session: sess } : undefined,
      )

      const created = await Allotment.create(
        [
          {
            studentId: student._id,
            roomId: claimedRoom._id,
            roomNo: claimedRoom.roomNo,
            bedNo: offer.bedNo,
            allottedBy: offer.offeredBy || null,
            status: 'Active',
          },
        ],
        sess ? { session: sess } : undefined,
      )
      allotment = created[0]

      await RoomRequest.findByIdAndUpdate(
        offer.requestId,
        { status: 'Approved', reviewedBy: offer.offeredBy || null, reviewedAt: new Date() },
        sess ? { session: sess } : undefined,
      )

      // Cancel any other pending offers for this student
      await RoomOffer.updateMany(
        { studentId: student._id, _id: { $ne: offer._id }, status: 'Pending' },
        { $set: { status: 'Cancelled', respondedAt: new Date() } },
        sess ? { session: sess } : undefined,
      )
    }

    if (session) {
      try {
        await session.withTransaction(async () => {
          await executeAccept(session)
        })
      } finally {
        await session.endSession()
      }
    } else {
      await executeAccept(null)
    }

    const updatedOffer = await RoomOffer.findById(offer._id).lean()
    const admins = await User.find({ role: 'admin' }).select('_id').lean()
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((admin) => ({
          userId: admin._id,
          title: `${student.name} accepted Room ${offer.roomNo}`,
          message: `${student.name} accepted the alternative room offer for ${offer.roomType} Room ${offer.roomNo} (${offer.floorName}, ${offer.bedNo}).`,
          type: 'room',
        })),
      ).catch(() => {})
    }

    res.json({ success: true, data: { offer: updatedOffer, allotment } })
  } catch (e) {
    next(e)
  }
})

hostelRouter.post('/room-offers/:id/reject', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const offerId = String(req.params.id)
    if (!mongoose.Types.ObjectId.isValid(offerId)) {
      throw new AppError(400, 'Invalid room offer ID.')
    }

    const offer = await RoomOffer.findById(offerId)
    if (!offer) throw new AppError(404, 'Room offer not found.')
    if (offer.studentId.toString() !== authUser?.id) {
      throw new AppError(403, 'You can only respond to your own room offers.')
    }
    if (offer.status !== 'Pending') {
      throw new AppError(409, `This room offer is already ${offer.status.toLowerCase()}.`)
    }

    offer.status = 'Rejected'
    offer.respondedAt = new Date()
    await offer.save()

    const admins = await User.find({ role: 'admin' }).select('_id').lean()
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((admin) => ({
          userId: admin._id,
          title: `${offer.studentName} declined Room ${offer.roomNo}`,
          message: `${offer.studentName} rejected the alternative room offer for Room ${offer.roomNo} (${offer.floorName}).`,
          type: 'room',
        })),
      ).catch(() => {})
    }

    res.json({ success: true, data: offer })
  } catch (e) {
    next(e)
  }
})

// Students directory
hostelRouter.get('/students', authorize('admin'), async (_req, res, next) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-passwordHash')
      .populate('roomId', 'roomNo floorName type')
      .sort({ createdAt: -1 })
      .lean()
    res.json({ success: true, data: students })
  } catch (e) {
    next(e)
  }
})

hostelRouter.post('/students', authorize('admin'), async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const { email, password = 'Password123!', roomNo, ...rest } = req.body

    const studentEmail = (
      email ||
      `${(rest.rollNo || 'std-' + Date.now()).toString().toLowerCase().replace(/[^a-z0-9]/g, '')}@student.hostelops.edu`
    ).toLowerCase()

    const exists = await User.exists({ email: studentEmail })
    if (exists) throw new AppError(409, 'Email is already registered.')

    const requestedRoomNo = typeof roomNo === 'string' ? roomNo.trim() : ''
    let room = null
    let vacantBed = null

    if (requestedRoomNo) {
      room = await Room.findOne({ roomNo: requestedRoomNo })
      if (!room) {
        throw new AppError(404, `Room '${requestedRoomNo}' not found.`)
      }

      if (room.status === 'Maintenance') {
        throw new AppError(400, `Room '${room.roomNo}' is currently under maintenance.`)
      }

      vacantBed = room.beds?.find((b) => b.isVacant)
      if (!vacantBed || (room.occupiedBeds || 0) >= room.capacity) {
        throw new AppError(
          409,
          `Room '${room.roomNo}' is already at full capacity (${room.capacity}/${room.capacity} beds occupied).`,
        )
      }
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const session = await mongoose.startSession().catch(() => null)
    let createdStudent = null

    if (session) {
      try {
        await session.withTransaction(async () => {
          const studentDoc = new User({
            ...rest,
            email: studentEmail,
            passwordHash,
            role: 'student',
            status: 'Active',
            roomId: room ? room._id : null,
            bedNo: vacantBed ? vacantBed.bedNo : null,
          })
          await studentDoc.save({ session })
          createdStudent = studentDoc.toObject()

          if (room && vacantBed) {
            vacantBed.isVacant = false
            vacantBed.studentId = studentDoc._id as any
            room.occupiedBeds = room.beds.filter((b) => !b.isVacant).length
            room.status = room.occupiedBeds >= room.capacity ? 'Occupied' : 'Booked'
            await room.save({ session })

            await Allotment.create(
              [
                {
                  studentId: studentDoc._id,
                  roomId: room._id,
                  roomNo: room.roomNo,
                  bedNo: vacantBed.bedNo,
                  allottedBy: authUser?.id,
                  status: 'Active',
                },
              ],
              { session },
            )
          }
        })
      } finally {
        await session.endSession()
      }
    } else {
      const studentDoc = await User.create({
        ...rest,
        email: studentEmail,
        passwordHash,
        role: 'student',
        status: 'Active',
        roomId: room ? room._id : null,
        bedNo: vacantBed ? vacantBed.bedNo : null,
      })
      createdStudent = studentDoc.toObject()

      if (room && vacantBed) {
        try {
          vacantBed.isVacant = false
          vacantBed.studentId = studentDoc._id as any
          room.occupiedBeds = room.beds.filter((b) => !b.isVacant).length
          room.status = room.occupiedBeds >= room.capacity ? 'Occupied' : 'Booked'
          await room.save()

          await Allotment.create({
            studentId: studentDoc._id,
            roomId: room._id,
            roomNo: room.roomNo,
            bedNo: vacantBed.bedNo,
            allottedBy: authUser?.id,
            status: 'Active',
          })
        } catch (linkError) {
          await User.findByIdAndUpdate(studentDoc._id, { roomId: null, bedNo: null })
          throw linkError
        }
      }
    }

    res.status(201).json({ success: true, data: createdStudent })
  } catch (e) {
    next(e)
  }
})

hostelRouter.delete('/students/:studentId', authorize('admin'), async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    if (!authUser) throw new AppError(401, 'Authentication required.')
    const summary = await deleteStudentTransactionally(String(req.params.studentId), authUser.id)
    res.json({ success: true, data: summary })
  } catch (e) {
    next(e)
  }
})

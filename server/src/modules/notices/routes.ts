import { Router } from 'express'
import mongoose from 'mongoose'
import { authenticate, authorize, type AuthRequest } from '../../middlewares/auth'
import { AppError } from '../../middlewares/errorHandler'
import { User } from '../auth/model'
import { Allotment, Floor, Room } from '../hostel/model'
import { Notice, Notification } from './model'

export const noticesRouter = Router()
noticesRouter.use(authenticate)

async function resolveTargetFloorRooms(targetIds: string[], targetFloor?: string) {
  const tokens = [...targetIds, ...(targetFloor ? [targetFloor] : [])]
    .map((t) => String(t || '').trim())
    .filter(Boolean)

  if (tokens.length === 0) return { floorIds: [] as string[], floorNames: [] as string[], roomIds: [] as mongoose.Types.ObjectId[] }

  const objectIds = tokens.filter((t) => mongoose.Types.ObjectId.isValid(t)).map((t) => new mongoose.Types.ObjectId(t))
  const numbers = tokens
    .map((t) => {
      const m = t.match(/\d+/)
      return m ? Number(m[0]) : NaN
    })
    .filter((n) => Number.isInteger(n))

  const floors = await Floor.find({
    $or: [
      ...(objectIds.length ? [{ _id: { $in: objectIds } }] : []),
      { name: { $in: tokens } },
      ...(numbers.length ? [{ floorNumber: { $in: numbers } }] : []),
    ],
  })
    .select('_id name floorNumber')
    .lean()

  const floorIds = floors.map((f) => f._id.toString())
  const floorNames = Array.from(new Set([...floors.map((f) => f.name), ...tokens]))

  const rooms = await Room.find({
    $or: [
      ...(floors.length ? [{ floorId: { $in: floors.map((f) => f._id) } }] : []),
      ...(floorNames.length ? [{ floorName: { $in: floorNames } }] : []),
    ],
  })
    .select('_id')
    .lean()

  return {
    floorIds,
    floorNames,
    roomIds: rooms.map((r) => r._id as mongoose.Types.ObjectId),
  }
}

async function getStudentFloorContext(studentId: string) {
  const [user, activeAllotment] = await Promise.all([
    User.findById(studentId).select('roomId').lean(),
    Allotment.findOne({ studentId, status: 'Active' }).select('roomId').lean(),
  ])
  const roomId = user?.roomId || activeAllotment?.roomId
  if (!roomId) return null

  const room = await Room.findById(roomId).select('floorId floorName').lean()
  if (!room) return null

  const floor = room.floorId
    ? await Floor.findById(room.floorId).select('_id name floorNumber').lean()
    : null

  return {
    floorId: floor?._id?.toString() || room.floorId?.toString() || '',
    floorName: floor?.name || room.floorName || '',
    floorNumber: floor?.floorNumber !== undefined ? String(floor.floorNumber) : '',
  }
}

function noticeMatchesStudentFloor(
  notice: { targetIds?: string[]; targetFloor?: string },
  ctx: { floorId: string; floorName: string; floorNumber: string } | null,
) {
  if (!ctx) return false
  const candidates = [
    ...(notice.targetIds || []),
    ...(notice.targetFloor ? [notice.targetFloor] : []),
  ]
    .map((v) => String(v || '').trim().toLowerCase())
    .filter(Boolean)

  if (candidates.length === 0) return false
  const floorKeys = [
    ctx.floorId.toLowerCase(),
    ctx.floorName.toLowerCase(),
    ctx.floorNumber.toLowerCase(),
    ctx.floorNumber ? `floor ${ctx.floorNumber}` : '',
  ].filter(Boolean)

  return candidates.some((c) => floorKeys.includes(c))
}

noticesRouter.get('/', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const notices = await Notice.find().sort({ createdAt: -1 }).lean()

    if (authUser?.role === 'admin') {
      res.json({ success: true, data: notices })
      return
    }

    const floorCtx = authUser?.id ? await getStudentFloorContext(authUser.id) : null
    const visible = notices.filter((n) => {
      if (n.audience === 'All') return true
      if (n.audience === 'Floor') return noticeMatchesStudentFloor(n, floorCtx)
      if (n.audience === 'Students') return Boolean(authUser?.id && (n.targetIds || []).includes(authUser.id))
      return false
    })

    res.json({ success: true, data: visible })
  } catch (e) {
    next(e)
  }
})

noticesRouter.post('/', authorize('admin'), async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const title = String(req.body.title || '').trim()
    const body = String(req.body.body ?? req.body.content ?? '').trim()
    if (!title || !body) {
      throw new AppError(400, 'Notice title and message body are required.')
    }

    const audience = ['All', 'Floor', 'Students'].includes(req.body.audience) ? req.body.audience : 'All'
    const targetIds: string[] = Array.isArray(req.body.targetIds)
      ? req.body.targetIds.map((x: unknown) => String(x)).filter(Boolean)
      : []
    const targetFloor = String(req.body.targetFloor || '').trim()
    const targetLabel = String(
      req.body.targetLabel ||
        (audience === 'All'
          ? 'All Residents'
          : audience === 'Floor'
            ? targetFloor || targetIds[0] || 'Selected Floor'
            : `${targetIds.length} Specific Student(s)`),
    ).trim()

    if (audience === 'Floor' && targetIds.length === 0 && !targetFloor) {
      throw new AppError(400, 'Please select a target floor for a floor-specific notice.')
    }
    if (audience === 'Students' && targetIds.length === 0) {
      throw new AppError(400, 'Please select at least one student for a targeted notice.')
    }

    const notice = await Notice.create({
      title,
      body,
      category: String(req.body.category || req.body.tag || 'Info').trim(),
      audience,
      targetIds,
      targetFloor,
      targetLabel,
      scheduledAt: req.body.scheduledAt || null,
      publishedBy: authUser?.id,
    })

    // Observer fan-out: create Notification docs only for targeted students
    let targetedStudentIds: mongoose.Types.ObjectId[] = []
    if (audience === 'All') {
      const students = await User.find({ role: 'student' }).select('_id').lean()
      targetedStudentIds = students.map((s) => s._id as mongoose.Types.ObjectId)
    } else if (audience === 'Floor') {
      const { roomIds } = await resolveTargetFloorRooms(targetIds, targetFloor)
      if (roomIds.length > 0) {
        const [usersInRooms, activeAllotments] = await Promise.all([
          User.find({ role: 'student', roomId: { $in: roomIds } }).select('_id').lean(),
          Allotment.find({ roomId: { $in: roomIds }, status: 'Active' }).select('studentId').lean(),
        ])
        const idSet = new Set<string>([
          ...usersInRooms.map((u) => u._id.toString()),
          ...activeAllotments.map((a) => a.studentId.toString()),
        ])
        targetedStudentIds = Array.from(idSet).map((id) => new mongoose.Types.ObjectId(id))
      }
    } else if (audience === 'Students' && targetIds.length > 0) {
      const validIds = targetIds.filter((id) => mongoose.Types.ObjectId.isValid(id))
      if (validIds.length > 0) {
        const students = await User.find({ role: 'student', _id: { $in: validIds } }).select('_id').lean()
        targetedStudentIds = students.map((s) => s._id as mongoose.Types.ObjectId)
      }
    }

    if (targetedStudentIds.length > 0) {
      await Notification.insertMany(
        targetedStudentIds.map((studentId) => ({
          userId: studentId,
          noticeId: notice._id,
          title: notice.title,
          message: notice.body,
          type: 'notice',
        })),
      )
    }

    res.status(201).json({ success: true, data: notice })
  } catch (e) {
    next(e)
  }
})

noticesRouter.patch('/:id', authorize('admin'), async (req, res, next) => {
  try {
    const updates: Record<string, unknown> = {}
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim()
    if (req.body.body !== undefined || req.body.content !== undefined) {
      updates.body = String(req.body.body ?? req.body.content).trim()
    }
    if (req.body.category !== undefined || req.body.tag !== undefined) {
      updates.category = String(req.body.category ?? req.body.tag).trim()
    }
    if (req.body.audience !== undefined && ['All', 'Floor', 'Students'].includes(req.body.audience)) {
      updates.audience = req.body.audience
    }
    if (req.body.targetIds !== undefined && Array.isArray(req.body.targetIds)) {
      updates.targetIds = req.body.targetIds.map((x: unknown) => String(x))
    }
    if (req.body.targetFloor !== undefined) updates.targetFloor = String(req.body.targetFloor).trim()
    if (req.body.targetLabel !== undefined) updates.targetLabel = String(req.body.targetLabel).trim()

    const updated = await Notice.findByIdAndUpdate(req.params.id, updates, { new: true }).lean()
    if (!updated) throw new AppError(404, 'Notice not found.')

    await Notification.updateMany(
      { noticeId: updated._id },
      { title: updated.title, message: updated.body },
    )

    res.json({ success: true, data: updated })
  } catch (e) {
    next(e)
  }
})

noticesRouter.delete('/:id', authorize('admin'), async (req, res, next) => {
  try {
    const deleted = await Notice.findByIdAndDelete(req.params.id).lean()
    if (!deleted) throw new AppError(404, 'Notice not found.')
    await Notification.deleteMany({ noticeId: deleted._id })
    res.json({ success: true, data: deleted })
  } catch (e) {
    next(e)
  }
})

noticesRouter.get('/notifications', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const list = await Notification.find({ userId: authUser?.id }).sort({ createdAt: -1 }).lean()
    res.json({ success: true, data: list })
  } catch (e) {
    next(e)
  }
})

noticesRouter.patch('/notifications/:id/read', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: authUser?.id },
      { read: true },
      { new: true },
    ).lean()
    if (!updated) throw new AppError(404, 'Notification not found.')
    res.json({ success: true, data: updated })
  } catch (e) {
    next(e)
  }
})

noticesRouter.patch('/notifications/read-all', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    await Notification.updateMany({ userId: authUser?.id, read: false }, { read: true })
    res.json({ success: true, data: { updated: true } })
  } catch (e) {
    next(e)
  }
})

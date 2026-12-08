import { Router } from 'express'
import mongoose from 'mongoose'
import { authenticate, authorize, type AuthRequest } from '../../middlewares/auth'
import { AppError } from '../../middlewares/errorHandler'
import { User } from '../auth/model'
import { Room } from '../hostel/model'
import { Notification } from '../notices/model'
import { Complaint } from './model'

export const complaintsRouter = Router()
complaintsRouter.use(authenticate)

complaintsRouter.get('/', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const filter = authUser?.role === 'admin' ? {} : { studentId: authUser?.id }
    const list = await Complaint.find(filter).sort({ createdAt: -1 }).lean()
    res.json({ success: true, data: list })
  } catch (e) {
    next(e)
  }
})

complaintsRouter.get('/:id', async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id).lean()
    if (!complaint) throw new AppError(404, 'Complaint not found.')
    res.json({ success: true, data: complaint })
  } catch (e) {
    next(e)
  }
})

complaintsRouter.post('/', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const user = await User.findById(authUser?.id).lean()
    if (!user) throw new AppError(404, 'User not found.')

    const { title, description, category, priority, roomNo, photos } = req.body
    if (!title?.trim() || !description?.trim() || !category?.trim()) {
      throw new AppError(400, 'Title, category, and description are required.')
    }

    let resolvedRoomNo = typeof roomNo === 'string' ? roomNo.trim() : ''
    if (!resolvedRoomNo && user.roomId) {
      const room = await Room.findById(user.roomId).select('roomNo').lean()
      resolvedRoomNo = room?.roomNo || ''
    }

    const created = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      priority: priority || 'Medium',
      photos: Array.isArray(photos) ? photos : [],
      roomId: user.roomId || null,
      roomNo: resolvedRoomNo,
      studentId: authUser?.id,
      studentName: user.name || 'Student',
      status: 'Open',
      history: [
        {
          step: 'Submitted',
          remark: 'Complaint filed by student',
          by: user.name || 'Student',
          timestamp: new Date(),
        },
      ],
    })

    const admins = await User.find({ role: 'admin' }).select('_id').lean()
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((admin) => ({
          userId: admin._id,
          title: `New ${created.priority} Complaint: ${created.title}`,
          message: `${user.name} (${resolvedRoomNo || 'Unassigned'}) reported a ${created.category} issue.`,
          type: 'complaint',
        })),
      ).catch(() => {})
    }

    res.status(201).json({ success: true, data: created })
  } catch (e) {
    next(e)
  }
})

complaintsRouter.patch('/:id', authorize('admin'), async (req, res, next) => {
  try {
    const id = String(req.params.id)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError(400, 'Invalid complaint ID.')
    }
    const complaint = await Complaint.findById(id)
    if (!complaint) throw new AppError(404, 'Complaint not found.')

    const { status, estimatedCost, cost, remark = '' } = req.body
    const allowedStatuses = ['Open', 'New', 'In Review', 'Approved', 'Resolved', 'Rejected']
    if (status) {
      if (!allowedStatuses.includes(status)) {
        throw new AppError(400, 'Invalid complaint status.')
      }
      complaint.status = status
    }
    if (estimatedCost !== undefined || cost !== undefined) {
      complaint.estimatedCost = Number(estimatedCost ?? cost)
    }

    complaint.history.push({
      step: status || 'Updated',
      remark,
      by: 'Admin',
      timestamp: new Date(),
    })
    await complaint.save()

    await Notification.create({
      userId: complaint.studentId,
      title: `Complaint '${complaint.title}' updated to ${complaint.status}`,
      message: remark || `Your complaint status is now ${complaint.status}.`,
      type: 'complaint',
    }).catch(() => {})

    res.json({ success: true, data: complaint })
  } catch (e) {
    next(e)
  }
})

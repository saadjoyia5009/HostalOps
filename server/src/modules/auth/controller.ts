import type { RequestHandler } from 'express'
import { z } from 'zod'
import * as service from './service'
import { AppError } from '../../middlewares/errorHandler'
import { AuthRequest } from '../../middlewares/auth'

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().optional(),
  rollNo: z.string().optional(),
  department: z.string().optional(),
  gender: z.string().optional(),
  roomTypePref: z.enum(['Single', 'Double', 'Triple']).optional(),
  roomType: z.enum(['Single', 'Double', 'Triple']).optional(),
  floorPref: z.enum(['Ground Floor', 'First Floor', 'Second Floor', 'Ground', 'First', 'Second']).optional(),
  preferredFloor: z.enum(['Ground Floor', 'First Floor', 'Second Floor', 'Ground', 'First', 'Second']).optional(),
  floorPreference: z.enum(['Ground Floor', 'First Floor', 'Second Floor', 'Ground', 'First', 'Second']).optional(),
  billingCategory: z.enum(['Room Only', 'Room + Mess']).optional(),
  messPlanId: z.string().optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

const send = (res: any, result: any) => {
  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 604800000,
  })
  res.status(200).json({ user: result.user, accessToken: result.accessToken })
}

export const register: RequestHandler = async (req, res, next) => {
  try {
    const result = await service.register(registerSchema.parse(req.body))
    res.status(201).json(result)
  } catch (e) {
    next(e)
  }
}

export const login: RequestHandler = async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body)
    send(res, await service.login(data.email, data.password))
  } catch (e) {
    next(e)
  }
}

export const refresh: RequestHandler = async (req, res, next) => {
  try {
    if (!req.cookies.refreshToken) throw new AppError(401, 'Refresh token is required.')
    send(res, await service.refresh(req.cookies.refreshToken))
  } catch (e) {
    next(e)
  }
}

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie('refreshToken')
  res.status(204).send()
}

type PopulatedRoom = { roomNo?: string; floorName?: string; type?: string } | null

async function resolveAllocatedRoom(record: { _id: unknown; roomId?: unknown }) {
  let roomObj = record.roomId as PopulatedRoom
  if (!roomObj?.roomNo) {
    const { Allotment } = await import('../hostel/model')
    const activeAllotment = await Allotment.findOne({ studentId: record._id, status: 'Active' })
      .populate('roomId', 'roomNo floorName type')
      .lean()
    roomObj = (activeAllotment?.roomId as PopulatedRoom) || null
  }
  if (!roomObj?.roomNo) {
    return { room: '', allocatedRoom: null }
  }
  const floorPart = roomObj.floorName ? ` · ${roomObj.floorName}` : ''
  const typePart = roomObj.type ? ` (${roomObj.type})` : ''
  return {
    room: `${roomObj.roomNo}${floorPart}${typePart}`,
    allocatedRoom: {
      roomNo: roomObj.roomNo,
      floorName: roomObj.floorName || '',
      type: roomObj.type || '',
    },
  }
}

export const me: RequestHandler = async (req, res, next) => {
  try {
    const user = (req as AuthRequest).user
    if (!user) throw new AppError(401, 'Authentication required.')
    const { User } = await import('./model')
    const record = await User.findById(user.id).populate('roomId', 'roomNo floorName type').lean()
    if (!record) throw new AppError(404, 'User not found.')
    const { room, allocatedRoom } = await resolveAllocatedRoom(record)
    res.json({
      user: {
        id: record._id.toString(),
        name: record.name,
        email: record.email,
        role: record.role,
        status: record.status,
        phone: record.phone || '',
        jazzCashNumber: record.jazzCashNumber || '',
        easypaisaNumber: record.easypaisaNumber || '',
        rollNo: record.rollNo,
        department: record.department,
        gender: record.gender || '',
        emergencyContact: record.guardianPhone || '',
        room,
        allocatedRoom,
        avatar: record.avatar || '',
      },
    })
  } catch (e) {
    next(e)
  }
}

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().max(120).optional(),
  phone: z.string().max(30).optional(),
  jazzCashNumber: z.string().max(30).optional(),
  easypaisaNumber: z.string().max(30).optional(),
  department: z.string().max(100).optional(),
  gender: z.string().max(30).optional(),
  emergencyContact: z.string().max(30).optional(),
  avatar: z.string().max(1_000_000).optional(),
})

export const updateMe: RequestHandler = async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    if (!authUser) throw new AppError(401, 'Authentication required.')
    const parsed = updateProfileSchema.parse(req.body)
    const { User } = await import('./model')

    const updates: Record<string, unknown> = {}
    if (parsed.name !== undefined) updates.name = parsed.name.trim()
    if (parsed.email !== undefined) {
      const normalizedEmail = parsed.email.trim().toLowerCase()
      const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: authUser.id } }).lean()
      if (existing) throw new AppError(409, 'Email address is already in use.')
      updates.email = normalizedEmail
    }
    if (parsed.phone !== undefined) updates.phone = parsed.phone.trim()
    if (parsed.jazzCashNumber !== undefined) updates.jazzCashNumber = parsed.jazzCashNumber.replace(/[^0-9+]/g, '')
    if (parsed.easypaisaNumber !== undefined) updates.easypaisaNumber = parsed.easypaisaNumber.replace(/[^0-9+]/g, '')
    if (parsed.department !== undefined) updates.department = parsed.department.trim()
    if (parsed.gender !== undefined) updates.gender = parsed.gender.trim()
    if (parsed.emergencyContact !== undefined) updates.guardianPhone = parsed.emergencyContact.trim()
    if (parsed.avatar !== undefined) updates.avatar = parsed.avatar

    const updated = await User.findByIdAndUpdate(authUser.id, updates, { new: true })
      .populate('roomId', 'roomNo floorName type')
      .lean()
    if (!updated) throw new AppError(404, 'User not found.')
    const { room, allocatedRoom } = await resolveAllocatedRoom(updated)

    res.json({
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        status: updated.status,
        phone: updated.phone || '',
        jazzCashNumber: updated.jazzCashNumber || '',
        easypaisaNumber: updated.easypaisaNumber || '',
        rollNo: updated.rollNo,
        department: updated.department,
        gender: updated.gender || '',
        emergencyContact: updated.guardianPhone || '',
        room,
        allocatedRoom,
        avatar: updated.avatar || '',
      },
    })
  } catch (e) {
    next(e)
  }
}

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
})

export const changePassword: RequestHandler = async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    if (!authUser) throw new AppError(401, 'Authentication required.')
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body)
    const { User } = await import('./model')
    const bcrypt = (await import('bcrypt')).default

    const record = await User.findById(authUser.id)
    if (!record) throw new AppError(404, 'User not found.')

    const valid = await bcrypt.compare(currentPassword, record.passwordHash)
    if (!valid) throw new AppError(400, 'Current password is incorrect.')

    record.passwordHash = await bcrypt.hash(newPassword, 12)
    await record.save()
    res.json({ success: true, message: 'Password updated successfully.' })
  } catch (e) {
    next(e)
  }
}

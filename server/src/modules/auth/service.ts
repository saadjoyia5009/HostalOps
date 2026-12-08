import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { User } from './model'
import { RoomRequest } from '../hostel/model'
import { MessPlan } from '../mess/model'
import { defaultMessPlans } from '../mess/defaultPlans'
import { Notification } from '../notices/model'
import { AppError } from '../../middlewares/errorHandler'
import { env } from '../../config/env'

const safe = (user: any) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  phone: user.phone,
  rollNo: user.rollNo,
  department: user.department,
  gender: user.gender,
  roomTypePref: user.roomTypePref,
  billingCategory: user.billingCategory,
  messPlanId: user.messPlanId,
  roomId: user.roomId,
  bedNo: user.bedNo,
  avatar: user.avatar || '',
})

const token = (user: any, type: 'access' | 'refresh') =>
  jwt.sign({ role: user.role }, type === 'access' ? env.accessSecret : env.refreshSecret, {
    subject: user._id.toString(),
    expiresIn: type === 'access' ? '15m' : '7d',
  })

const ADMIN_EMAIL = 'sidraiqbal@gmail.com'

const normalizeFloorPref = (raw?: string) => {
  if (!raw) return null
  const val = raw.trim()
  if (val === 'Ground' || val === 'Ground Floor') return 'Ground Floor'
  if (val === 'First' || val === 'First Floor') return 'First Floor'
  if (val === 'Second' || val === 'Second Floor') return 'Second Floor'
  return null
}

export async function register(data: any) {
  const email = data.email.toLowerCase()
  if (email === ADMIN_EMAIL) {
    throw new AppError(409, 'This email is reserved for Admin.')
  }
  if (await User.exists({ email })) {
    throw new AppError(409, 'Email is already registered.')
  }

  const roomTypePref = data.roomTypePref || data.roomType
  if (!roomTypePref || !['Single', 'Double', 'Triple'].includes(roomTypePref)) {
    throw new AppError(400, 'Room type preference must be Single, Double, or Triple.')
  }

  const floorPref = normalizeFloorPref(
    data.floorPref || data.preferredFloor || data.floorPreference,
  )
  if (!floorPref) {
    throw new AppError(
      400,
      'Preferred floor is required and must be Ground Floor, First Floor, or Second Floor.',
    )
  }

  const billingCategory = data.billingCategory || 'Room Only'
  if (!['Room Only', 'Room + Mess'].includes(billingCategory)) {
    throw new AppError(400, 'Select Room Only or Room + Mess.')
  }
  let messPlanId = null
  if (billingCategory === 'Room + Mess') {
    if (!data.messPlanId) throw new AppError(400, 'Select a mess plan for Room + Mess.')
    await Promise.all(
      defaultMessPlans.map((plan) => MessPlan.updateOne({ slug: plan.slug }, { $setOnInsert: plan }, { upsert: true })),
    )
    const plan = await MessPlan.findById(data.messPlanId).lean()
    if (!plan) throw new AppError(400, 'Selected mess plan is not available.')
    messPlanId = plan._id
  }

  const user = await User.create({
    ...data,
    email,
    roomTypePref,
    billingCategory,
    messPlanId,
    passwordHash: await bcrypt.hash(data.password, 12),
    role: 'student',
    status: 'Pending',
  })

  // Automatically create an initial RoomRequest for Admin approval
  const roomRequest = await RoomRequest.create({
    studentId: user._id,
    studentName: user.name,
    roomTypePref,
    floorPref,
    billingCategory,
    messPlanId,
    remarks: data.remarks || 'Initial registration room request',
    status: 'Pending',
  })

  // Notify admin(s) about the new room request
  const admins = await User.find({ role: 'admin' }).select('_id').lean()
  if (admins.length > 0) {
    await Notification.insertMany(
      admins.map((admin) => ({
        userId: admin._id,
        title: `New ${roomTypePref} room request from ${user.name}`,
        message: `${user.name} (${user.rollNo || user.email}) requested a ${roomTypePref} room on ${floorPref}.`,
        type: 'room',
      })),
    ).catch(() => {})
  }

  return {
    pendingApproval: true,
    message: 'Registration submitted. Your room request has been sent to Admin for approval.',
    user: safe(user),
    roomRequest,
  }
}

export async function login(email: string, password: string) {
  const normalizedEmail = email.toLowerCase()
  const user = await User.findOne({ email: normalizedEmail })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, 'Invalid email or password.')
  }

  if (user.role === 'admin' && user.email.toLowerCase() !== ADMIN_EMAIL) {
    throw new AppError(403, 'Admin login is restricted to the authorized admin email only.')
  }

  if (user.status === 'Pending') {
    throw new AppError(
      403,
      'Your account is pending admin approval. You can log in once an admin approves your request.',
    )
  }

  if (user.status === 'Rejected') {
    throw new AppError(403, 'Your registration request was rejected by the admin.')
  }

  if (user.status === 'Inactive') {
    throw new AppError(403, 'Your account is inactive. Please contact admin.')
  }

  return {
    user: safe(user),
    accessToken: token(user, 'access'),
    refreshToken: token(user, 'refresh'),
  }
}

export async function refresh(value: string) {
  const payload = jwt.verify(value, env.refreshSecret) as { sub: string }
  const user = await User.findById(payload.sub)
  if (!user || user.status !== 'Active') {
    throw new AppError(401, 'Invalid refresh token.')
  }
  return {
    user: safe(user),
    accessToken: token(user, 'access'),
    refreshToken: token(user, 'refresh'),
  }
}

import { Router } from 'express'
import { authenticate, authorize, type AuthRequest } from '../../middlewares/auth'
import { AppError } from '../../middlewares/errorHandler'
import { User } from '../auth/model'
import { Allotment } from '../hostel/model'
import { GuestMealRequest, MessSubscription } from '../mess/model'
import { Bill } from './model'

export const billingRouter = Router()
billingRouter.use(authenticate)

type BillingCategory = 'room-only' | 'room-and-mess'

const roomRentByFloorAndType: Record<number, Record<string, number>> = {
  0: { Single: 7000, Double: 4500, Triple: 2500 },
  1: { Single: 8000, Double: 5500, Triple: 3500 },
  2: { Single: 8500, Double: 6000, Triple: 3000 },
}

type BillingMonth = { value: string; start: Date; end: Date }

const parseBillingMonth = (value: unknown): BillingMonth => {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new AppError(400, 'Billing month must use the YYYY-MM format.')
  }
  const [year, month] = value.split('-').map(Number)
  return { value, start: new Date(Date.UTC(year, month - 1, 1)), end: new Date(Date.UTC(year, month, 1)) }
}

const getRoomRent = (room: any) => {
  const floorNumber = Number(room?.floorId?.floorNumber)
  return roomRentByFloorAndType[floorNumber]?.[room?.type] || Number(room?.rent) || 0
}

const getBillableStudents = async (category: BillingCategory, billingMonth?: BillingMonth) => {
  const allotments = await Allotment.find({ status: 'Active' })
    .select('studentId roomId roomNo')
    .populate({ path: 'roomId', select: 'roomNo type rent floorId', populate: { path: 'floorId', select: 'floorNumber' } })
    .lean()
  const studentIds = Array.from(new Set(allotments.map((allotment: any) => allotment.studentId.toString())))
  if (!studentIds.length) return []

  const activeSubscriptions = await MessSubscription.find({
    status: 'Active',
    $or: [{ endedAt: null }, { endedAt: { $gt: new Date() } }],
  })
    .select('studentId planName monthlyFee startedAt')
    .sort({ startedAt: -1, createdAt: -1 })
    .lean()
  const subscriptionByStudentId = new Map<string, any>()
  activeSubscriptions.forEach((subscription: any) => {
    const studentId = subscription.studentId.toString()
    if (!subscriptionByStudentId.has(studentId)) subscriptionByStudentId.set(studentId, subscription)
  })
  const allottedByStudentId = new Map(allotments.map((allotment: any) => [allotment.studentId.toString(), allotment]))
  const eligibleStudentIds = studentIds.filter((studentId) => {
    const allotment: any = allottedByStudentId.get(studentId)
    if (!allotment?.roomId || getRoomRent(allotment.roomId) <= 0) return false
    return category === 'room-and-mess'
      ? subscriptionByStudentId.has(studentId) && Number(subscriptionByStudentId.get(studentId).monthlyFee) > 0
      : !subscriptionByStudentId.has(studentId)
  })
  if (!eligibleStudentIds.length) return []

  const students = await User.find({
    _id: { $in: eligibleStudentIds },
    role: 'student',
    status: 'Active',
  })
    .select('name rollNo')
    .lean()

  const guestMealsByStudentId = new Map<string, any[]>()
  if (category === 'room-and-mess' && billingMonth) {
    const guestMeals = await GuestMealRequest.find({
      studentId: { $in: eligibleStudentIds },
      status: 'Approved',
      billedInvoiceId: null,
      mealDate: { $gte: billingMonth.start, $lt: billingMonth.end },
    })
      .select('studentId mealDate meal guestCount totalAmount')
      .lean()
    guestMeals.forEach((guestMeal: any) => {
      const studentId = guestMeal.studentId.toString()
      guestMealsByStudentId.set(studentId, [...(guestMealsByStudentId.get(studentId) || []), guestMeal])
    })
  }

  return students.map((student: any) => {
    const allotment: any = allottedByStudentId.get(student._id.toString())
    const subscription = subscriptionByStudentId.get(student._id.toString())
    const guestMeals = guestMealsByStudentId.get(student._id.toString()) || []
    return {
      _id: student._id,
      name: student.name,
      rollNo: student.rollNo || '',
      roomNo: allotment?.roomNo || allotment?.roomId?.roomNo || '',
      roomType: allotment?.roomId?.type || '',
      roomRent: getRoomRent(allotment?.roomId),
      messPlanName: subscription?.planName || '',
      messMonthlyFee: Number(subscription?.monthlyFee) || 0,
      guestMealTotal: guestMeals.reduce((total, guestMeal) => total + Number(guestMeal.totalAmount || 0), 0),
      guestMealCount: guestMeals.length,
      guestMeals,
    }
  })
}

const parseBillingCategory = (value: unknown): BillingCategory => {
  if (value === 'room-only' || value === 'room-and-mess') return value
  throw new AppError(400, 'Billing category must be Room Only or Room + Mess.')
}

billingRouter.get('/', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const includeArchived = authUser?.role === 'admin' && req.query.includeArchived === 'true'
    const baseFilter: Record<string, unknown> =
      authUser?.role === 'admin' ? {} : { studentId: authUser?.id }
    if (!includeArchived) {
      baseFilter.archived = { $ne: true }
      baseFilter.status = { $nin: ['Archived', 'Cancelled'] }
    }
    const bills = await Bill.find(baseFilter).sort({ createdAt: -1 }).lean()
    const studentIds = Array.from(
      new Set(bills.map((b: any) => b.studentId?.toString()).filter(Boolean)),
    )
    const students =
      studentIds.length > 0
        ? await User.find({ _id: { $in: studentIds } })
            .select('name rollNo roomId')
            .populate('roomId', 'roomNo')
            .lean()
        : []
    const studentMap = new Map(students.map((s: any) => [s._id.toString(), s]))

    const enriched = bills.map((b: any) => {
      const stu: any = studentMap.get(b.studentId?.toString() || '')
      return {
        ...b,
        rollNo: b.rollNo || stu?.rollNo || '',
        roomNo: b.roomNo || stu?.roomId?.roomNo || '',
      }
    })
    res.json({ success: true, data: enriched })
  } catch (e) {
    next(e)
  }
})

billingRouter.get('/eligible-students', authorize('admin'), async (req, res, next) => {
  try {
    const category = parseBillingCategory(req.query.category)
    const billingMonth = req.query.month ? parseBillingMonth(req.query.month) : undefined
    const students = await getBillableStudents(category, billingMonth)
    res.json({ success: true, data: students })
  } catch (e) {
    next(e)
  }
})

billingRouter.get('/:id', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const bill = await Bill.findById(req.params.id).lean()
    if (!bill) throw new AppError(404, 'Bill not found.')
    if (authUser?.role !== 'admin' && bill.studentId.toString() !== authUser?.id) {
      throw new AppError(403, 'You do not have access to this bill.')
    }
    const stu: any = await User.findById(bill.studentId)
      .select('name rollNo roomId')
      .populate('roomId', 'roomNo')
      .lean()
    res.json({
      success: true,
      data: {
        ...bill,
        rollNo: (bill as any).rollNo || stu?.rollNo || '',
        roomNo: (bill as any).roomNo || stu?.roomId?.roomNo || '',
      },
    })
  } catch (e) {
    next(e)
  }
})

billingRouter.post('/generate', authorize('admin'), async (req, res, next) => {
  try {
    const { month, dueDate, billingCategory, studentIds } = req.body
    const category = parseBillingCategory(billingCategory)
    const billingMonth = parseBillingMonth(month)
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      throw new AppError(400, 'Select at least one eligible student before generating bills.')
    }
    const eligibleStudents = await getBillableStudents(category, billingMonth)
    const eligibleById = new Map(eligibleStudents.map((student: any) => [student._id.toString(), student]))
    const selectedIds = Array.from(new Set(studentIds.map(String)))
    if (selectedIds.some((studentId) => !eligibleById.has(studentId))) {
      throw new AppError(400, 'One or more selected students are not eligible for this billing category.')
    }
    const students = selectedIds.map((studentId) => eligibleById.get(studentId)!)
    const duplicateBills = await Bill.find({
      studentId: { $in: selectedIds },
      month: billingMonth.value,
      archived: { $ne: true },
      status: { $nin: ['Cancelled', 'Archived'] },
    })
      .select('studentId')
      .lean()
    if (duplicateBills.length) {
      throw new AppError(409, 'A current monthly invoice already exists for one or more selected students.')
    }
    const docs = students.map((s) => {
      const guestMealItems = category === 'room-and-mess'
        ? s.guestMeals.map((guestMeal: any) => ({
            name: `Guest Meal · ${guestMeal.meal} · ${new Date(guestMeal.mealDate).toISOString().slice(0, 10)}`,
            amount: Number(guestMeal.totalAmount),
            category: 'Guest Meal',
          }))
        : []
      const items = [
        { name: 'Room Rent', amount: s.roomRent, category: 'Rent' },
        ...(category === 'room-and-mess'
          ? [{ name: s.messPlanName, amount: s.messMonthlyFee, category: 'Mess' }]
          : []),
        ...guestMealItems,
      ]
      return {
      studentId: s._id,
      studentName: s.name,
      month: billingMonth.value,
      items,
      totalAmount: items.reduce((total: number, item: { amount: number }) => total + item.amount, 0),
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 10 * 86400000),
      status: 'Pending',
      revisions: [
        {
          revisionId: `REV-${Date.now()}`,
          type: 'Initial Generation',
          reason: 'Monthly batch billing',
          adjustedBy: 'Admin',
          snapshotItems: items,
        },
      ],
      }
    })

    const created = await Bill.insertMany(docs)
    if (category === 'room-and-mess') {
      await Promise.all(
        students.map((student, index) => {
          const guestMealIds = student.guestMeals.map((guestMeal: any) => guestMeal._id)
          if (!guestMealIds.length) return null
          return GuestMealRequest.updateMany(
            { _id: { $in: guestMealIds }, status: 'Approved', billedInvoiceId: null },
            { billedInvoiceId: created[index]._id, billedAt: new Date() },
          )
        }),
      )
    }
    res.status(201).json({ success: true, data: created })
  } catch (e) {
    next(e)
  }
})

billingRouter.patch('/:id', authorize('admin'), async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
    if (!bill) throw new AppError(404, 'Bill not found.')

    const { items, reason = 'Manual adjustment', type = 'Adjustment' } = req.body
    if (Array.isArray(items)) {
      bill.revisions.unshift({
        revisionId: `REV-${Date.now()}`,
        type,
        reason,
        adjustedBy: 'Admin',
        timestamp: new Date(),
        snapshotItems: bill.items,
      })
      bill.set('items', items)
      bill.totalAmount = items.reduce((s: number, i: { amount: number }) => s + Number(i.amount), 0)
    }
    if (req.body.status) bill.status = req.body.status
    await bill.save()
    res.json({ success: true, data: bill })
  } catch (e) {
    next(e)
  }
})

billingRouter.post('/:id/rollback', authorize('admin'), async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
    if (!bill) throw new AppError(404, 'Bill not found.')
    const rev = bill.revisions.find((r) => r.revisionId === req.body.revisionId)
    if (!rev) throw new AppError(404, 'Revision snapshot not found.')

    bill.items = rev.snapshotItems
    bill.totalAmount = rev.snapshotItems.reduce((s, i) => s + Number(i.amount), 0)
    bill.revisions.unshift({
      revisionId: `REV-${Date.now()}`,
      type: 'Rollback',
      reason: `Rolled back to ${rev.revisionId}`,
      adjustedBy: 'Admin',
      timestamp: new Date(),
      snapshotItems: bill.items,
    })
    await bill.save()
    res.json({ success: true, data: bill })
  } catch (e) {
    next(e)
  }
})

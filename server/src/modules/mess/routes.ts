import { Router } from 'express'
import { z } from 'zod'
import { authenticate, authorize, type AuthRequest } from '../../middlewares/auth'
import { AppError } from '../../middlewares/errorHandler'
import { defaultMessPlans } from './defaultPlans'
import { resolveMealPhoto } from './mealImages'
import { GuestMealRequest, MessMenu, MessPlan } from './model'

function withResolvedMealPhoto(meal: any, mealType: 'breakfast' | 'lunch' | 'dinner') {
  if (!meal) return meal
  const currentPhoto = typeof meal.photo === 'string' ? meal.photo.trim() : ''
  const needsAutoPhoto = !currentPhoto || currentPhoto === '/images/common-area.webp'
  return {
    ...meal,
    photo: needsAutoPhoto ? resolveMealPhoto(meal.dish, mealType) : currentPhoto,
  }
}

function normalizePlanDays(days: any[] = []) {
  return days.map((day) => ({
    ...day,
    breakfast: withResolvedMealPhoto(day.breakfast, 'breakfast'),
    lunch: withResolvedMealPhoto(day.lunch, 'lunch'),
    dinner: withResolvedMealPhoto(day.dinner, 'dinner'),
  }))
}

export const messRouter = Router()
messRouter.use((req, res, next) => {
  if (req.method === 'GET' && req.path === '/plans') return next()
  return authenticate(req, res, next)
})

const guestMealSchema = z.object({
  date: z.coerce.date(),
  meal: z.enum(['Breakfast', 'Lunch', 'Dinner']),
  count: z.coerce.number().int().min(1).max(20),
})

const guestMealStatusSchema = z.object({
  status: z.enum(['Approved', 'Rejected']),
})

const mealRateField = { Breakfast: 'breakfast', Lunch: 'lunch', Dinner: 'dinner' } as const

const planUpdateSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  monthlyFee: z.coerce.number().positive().optional(),
})

const planDaySchema = z.object({
  breakfast: z.object({ dish: z.string().trim().min(1), items: z.array(z.string()).default([]), calories: z.number().optional(), veg: z.boolean().optional(), photo: z.string().optional() }),
  lunch: z.object({ dish: z.string().trim().min(1), items: z.array(z.string()).default([]), calories: z.number().optional(), veg: z.boolean().optional(), photo: z.string().optional() }),
  dinner: z.object({ dish: z.string().trim().min(1), items: z.array(z.string()).default([]), calories: z.number().optional(), veg: z.boolean().optional(), photo: z.string().optional() }),
})

async function ensureDefaultPlans() {
  await Promise.all(
    defaultMessPlans.map((plan) =>
      MessPlan.updateOne({ slug: plan.slug }, { $setOnInsert: plan }, { upsert: true }),
    ),
  )
}

async function guestMealList(filter: Record<string, unknown>) {
  return GuestMealRequest.find(filter)
    .populate('studentId', 'name email rollNo')
    .populate('reviewedBy', 'name email')
    .sort({ mealDate: -1, createdAt: -1 })
    .lean()
}

messRouter.get('/guest-meals', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const filter = authUser?.role === 'admin' ? {} : { studentId: authUser?.id }
    res.json({ success: true, data: await guestMealList(filter) })
  } catch (error) {
    next(error)
  }
})

messRouter.get('/plans', async (_req, res, next) => {
  try {
    await ensureDefaultPlans()
    const plans = await MessPlan.find().sort({ monthlyFee: 1 }).lean()
    const normalized = plans.map((plan) => ({ ...plan, days: normalizePlanDays(plan.days) }))
    res.json({ success: true, data: normalized })
  } catch (error) {
    next(error)
  }
})

messRouter.patch('/plans/:slug', authorize('admin'), async (req, res, next) => {
  try {
    await ensureDefaultPlans()
    const update = planUpdateSchema.parse(req.body)
    const plan = await MessPlan.findOneAndUpdate({ slug: req.params.slug }, update, { new: true, runValidators: true }).lean()
    if (!plan) throw new AppError(404, 'Mess plan not found.')
    res.json({ success: true, data: plan })
  } catch (error) {
    next(error)
  }
})

messRouter.patch('/plans/:slug/days/:day', authorize('admin'), async (req, res, next) => {
  try {
    await ensureDefaultPlans()
    const update = planDaySchema.parse(req.body)
    const breakfast = withResolvedMealPhoto(update.breakfast, 'breakfast')
    const lunch = withResolvedMealPhoto(update.lunch, 'lunch')
    const dinner = withResolvedMealPhoto(update.dinner, 'dinner')
    const plan = await MessPlan.findOneAndUpdate(
      { slug: req.params.slug, 'days.day': req.params.day },
      { $set: { 'days.$.breakfast': breakfast, 'days.$.lunch': lunch, 'days.$.dinner': dinner } },
      { new: true, runValidators: true },
    ).lean()
    if (!plan) throw new AppError(404, 'Mess plan or day not found.')
    res.json({ success: true, data: { ...plan, days: normalizePlanDays(plan.days) } })
  } catch (error) {
    next(error)
  }
})

messRouter.get('/guest-meals/admin', authorize('admin'), async (_req, res, next) => {
  try {
    res.json({ success: true, data: await guestMealList({}) })
  } catch (error) {
    next(error)
  }
})

messRouter.post('/guest-meals', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    if (!authUser || authUser.role !== 'student') {
      throw new AppError(403, 'Only students can submit guest meal requests.')
    }
    const payload = guestMealSchema.parse(req.body)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const mealDate = new Date(payload.date)
    mealDate.setHours(0, 0, 0, 0)
    if (mealDate < today) throw new AppError(400, 'Guest meal date cannot be in the past.')

    const menu =
      (await MessMenu.findOne({ cycle: 'current' }).lean()) ||
      (await MessMenu.findOne().sort({ createdAt: -1 }).lean())
    if (!menu) throw new AppError(409, 'Guest meal booking is unavailable until the admin publishes a mess menu.')

    const unitPrice = Number(menu.rates?.[mealRateField[payload.meal]] || 0)
    if (unitPrice <= 0) throw new AppError(409, 'The selected meal does not have an active guest rate.')

    const duplicate = await GuestMealRequest.exists({
      studentId: authUser.id,
      mealDate,
      meal: payload.meal,
      status: 'Pending',
    })
    if (duplicate) throw new AppError(409, 'You already have a pending request for this meal and date.')

    const created = await GuestMealRequest.create({
      studentId: authUser.id,
      mealDate,
      meal: payload.meal,
      guestCount: payload.count,
      unitPrice,
      totalAmount: unitPrice * payload.count,
    })
    const result = await GuestMealRequest.findById(created._id)
      .populate('studentId', 'name email rollNo')
      .lean()
    res.status(201).json({ success: true, data: result })
  } catch (error) {
    next(error)
  }
})

messRouter.patch('/guest-meals/:id', authorize('admin'), async (req, res, next) => {
  try {
    const { status } = guestMealStatusSchema.parse(req.body)
    const authUser = (req as AuthRequest).user
    const request = await GuestMealRequest.findById(req.params.id)
    if (!request) throw new AppError(404, 'Guest meal request not found.')
    if (request.status !== 'Pending') throw new AppError(409, 'Only pending guest meal requests can be reviewed.')
    request.status = status
    request.reviewedBy = authUser?.id as any
    request.reviewedAt = new Date()
    await request.save()
    const result = await GuestMealRequest.findById(request._id)
      .populate('studentId', 'name email rollNo')
      .populate('reviewedBy', 'name email')
      .lean()
    res.json({ success: true, data: result })
  } catch (error) {
    next(error)
  }
})

messRouter.get('/', async (_req, res, next) => {
  try {
    const menus = await MessMenu.find().sort({ createdAt: -1 }).lean()
    const normalized = menus.map((menu) => ({ ...menu, days: normalizePlanDays(menu.days) }))
    res.json({ success: true, data: normalized })
  } catch (e) {
    next(e)
  }
})

messRouter.put('/:cycle', authorize('admin'), async (req, res, next) => {
  try {
    const body = { ...req.body }
    if (Array.isArray(body.days)) {
      body.days = normalizePlanDays(body.days)
    }
    const menu = await MessMenu.findOneAndUpdate(
      { cycle: req.params.cycle },
      { ...body, cycle: req.params.cycle },
      { new: true, upsert: true },
    ).lean()
    res.json({ success: true, data: menu })
  } catch (e) {
    next(e)
  }
})

messRouter.post('/clone', authorize('admin'), async (req, res, next) => {
  try {
    const { fromCycle, toCycle } = req.body
    const source = await MessMenu.findOne({ cycle: fromCycle }).lean()
    if (!source) throw new AppError(404, 'Source mess menu cycle not found.')

    const cloned = await MessMenu.findOneAndUpdate(
      { cycle: toCycle },
      { cycle: toCycle, days: source.days, rates: source.rates, clonedFrom: fromCycle },
      { new: true, upsert: true },
    ).lean()
    res.status(201).json({ success: true, data: cloned })
  } catch (e) {
    next(e)
  }
})

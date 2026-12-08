import { Router } from 'express'
import { authenticate, authorize } from '../../middlewares/auth'
import { Settings } from './model'

export const settingsRouter = Router()
settingsRouter.use(authenticate, authorize('admin'))

settingsRouter.get('/', async (_req, res, next) => {
  try {
    let doc = await Settings.findOne({ key: 'global' }).lean()
    if (!doc) doc = (await Settings.create({ key: 'global' })).toObject()
    res.json({ success: true, data: doc })
  } catch (e) {
    next(e)
  }
})

settingsRouter.put('/', async (req, res, next) => {
  try {
    const allowed: Record<string, unknown> = { key: 'global' }
    const {
      hostelName,
      contactEmail,
      contactPhone,
      feeRates,
      messRate,
      dueDay,
      lateFeePercent,
      graceDays,
      notificationsEnabled,
      notifyEmail,
      notifySMS,
    } = req.body

    if (hostelName !== undefined) allowed.hostelName = hostelName
    if (contactEmail !== undefined) allowed.contactEmail = contactEmail
    if (contactPhone !== undefined) allowed.contactPhone = contactPhone
    if (feeRates !== undefined) allowed.feeRates = feeRates
    if (messRate !== undefined) allowed.messRate = Number(messRate)
    if (dueDay !== undefined) allowed.dueDay = Number(dueDay)
    if (lateFeePercent !== undefined) allowed.lateFeePercent = Number(lateFeePercent)
    if (graceDays !== undefined) allowed.graceDays = Number(graceDays)
    if (notificationsEnabled !== undefined) allowed.notificationsEnabled = Boolean(notificationsEnabled)
    if (notifyEmail !== undefined) allowed.notifyEmail = Boolean(notifyEmail)
    if (notifySMS !== undefined) allowed.notifySMS = Boolean(notifySMS)

    const doc = await Settings.findOneAndUpdate(
      { key: 'global' },
      allowed,
      { new: true, upsert: true },
    ).lean()
    res.json({ success: true, data: doc })
  } catch (e) {
    next(e)
  }
})

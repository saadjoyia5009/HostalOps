import { Router } from 'express'
import { authenticate, authorize, type AuthRequest } from '../../middlewares/auth'
import { AuditLog } from './model'

export const auditRouter = Router()
auditRouter.use(authenticate)

auditRouter.get('/', authorize('admin'), async (_req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(200).lean()
    res.json({ success: true, data: logs })
  } catch (e) {
    next(e)
  }
})

auditRouter.post('/', async (req, res, next) => {
  try {
    const authUser = (req as AuthRequest).user
    const log = await AuditLog.create({ ...req.body, actorId: authUser?.id })
    res.status(201).json({ success: true, data: log })
  } catch (e) {
    next(e)
  }
})

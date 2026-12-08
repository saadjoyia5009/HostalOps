import { Router } from 'express'
import * as controller from './controller'
import { authenticate } from '../../middlewares/auth'

export const authRouter = Router()
authRouter.post('/register', controller.register)
authRouter.post('/login', controller.login)
authRouter.post('/refresh', controller.refresh)
authRouter.post('/logout', controller.logout)
authRouter.get('/me', authenticate, controller.me)
authRouter.patch('/me', authenticate, controller.updateMe)
authRouter.post('/change-password', authenticate, controller.changePassword)

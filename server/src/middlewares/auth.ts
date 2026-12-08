// PATTERN: Proxy | CATEGORY: Structural
import type { RequestHandler } from 'express'; import jwt from 'jsonwebtoken'; import { AppError } from './errorHandler'; import { env } from '../config/env'
export type AuthRequest = Express.Request & { user?: { id:string; role:string } }
export const authenticate: RequestHandler = (req,res,next) => { try { const token=req.headers.authorization?.replace('Bearer ',''); if(!token) throw new AppError(401,'Authentication required.'); const value=jwt.verify(token,env.accessSecret) as {sub:string;role:string}; (req as AuthRequest).user={id:value.sub,role:value.role}; next() } catch { next(new AppError(401,'Invalid or expired access token.')) } }
export const authorize=(...roles:string[]):RequestHandler=>(req,res,next)=>roles.includes((req as AuthRequest).user?.role||'')?next():next(new AppError(403,'You do not have access to this resource.'))
export class BillAccessProxy { canAccess(ownerId:string, requesterId:string, role:string){ return ownerId===requesterId||['finance','admin'].includes(role) } }

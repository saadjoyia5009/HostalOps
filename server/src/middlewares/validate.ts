import type { RequestHandler } from 'express'
import type { ZodTypeAny } from 'zod'
import { AppError } from './errorHandler'

export function validate(schema: ZodTypeAny): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse({ body: request.body, params: request.params, query: request.query })
    if (!result.success) return next(new AppError(400, result.error.issues.map((issue) => issue.message).join(', ')))
    next()
  }
}

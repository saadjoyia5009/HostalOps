import type { ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'

export class AppError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message)
    this.name = 'AppError'
  }
}

export const errorHandler: ErrorRequestHandler = (error: any, _request, response, _next) => {
  if (error instanceof ZodError) {
    return response.status(400).json({ message: 'Validation failed.', errors: error.flatten().fieldErrors })
  }

  // Handle Mongoose / MongoDB Duplicate Key Error (E11000)
  if (error?.code === 11000) {
    const key = error.keyValue ? Object.keys(error.keyValue)[0] : undefined
    let message = 'A record with this information already exists.'
    if (key === 'floorNumber') {
      message = `Floor number ${error.keyValue.floorNumber} already exists. Please choose a different floor number.`
    } else if (key === 'roomNo') {
      message = `Room number '${error.keyValue.roomNo}' already exists.`
    } else if (key === 'email') {
      message = 'An account with this email address already exists.'
    } else if (key) {
      message = `Duplicate entry for ${key}.`
    }
    return response.status(409).json({ message, errors: [] })
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (error?.name === 'CastError') {
    return response.status(400).json({ message: 'Invalid identifier format.', errors: [] })
  }

  // Handle Mongoose ValidationError
  if (error?.name === 'ValidationError') {
    return response.status(400).json({ message: error.message || 'Validation failed.', errors: [] })
  }

  const statusCode = error instanceof AppError ? error.statusCode : 500
  const message = error instanceof AppError ? error.message : 'An unexpected server error occurred.'
  if (statusCode === 500) console.error(error)
  response.status(statusCode).json({ message, errors: [] })
}

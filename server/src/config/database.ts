import mongoose from 'mongoose'
import { env } from './env'

export async function connectDatabase(): Promise<void> {
  if (!env.mongoUri) {
    console.warn('MONGODB_URI is not configured; database connection was skipped.')
    return
  }

  await mongoose.connect(env.mongoUri)
  console.info('MongoDB connected.')
}

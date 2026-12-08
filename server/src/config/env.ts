import 'dotenv/config'

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 5000),
  mongoUri: process.env.MONGO_URI ?? process.env.MONGODB_URI,
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  accessSecret: process.env.JWT_ACCESS_SECRET ?? 'development-access-secret',
  refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'development-refresh-secret',
}

import { app } from './app'
import { connectDatabase } from './config/database'
import { env } from './config/env'

async function startServer(): Promise<void> {
  await connectDatabase()
  await new Promise<void>((resolve, reject) => {
    const server = app.listen(env.port, () => {
      console.info(`HostelOps server listening on port ${env.port}`)
      resolve()
    })
    server.once('error', reject)
  })
}

void startServer().catch((error: unknown) => {
  console.error('Server startup failed.', error)
  process.exit(1)
})

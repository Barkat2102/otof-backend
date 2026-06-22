import 'dotenv/config'
import app from './app'
import { connectDB } from './config/database'
import { getRedis } from './config/redis'
import { startEmailWorker } from './workers/email.worker'
import logger from './utils/logger'

const PORT = process.env.PORT || 5000

const start = async () => {
  await connectDB()

  // Init Redis (non-blocking — app works without it)
  getRedis()

  // Start RabbitMQ email worker (non-blocking — app works without it)
  startEmailWorker().catch((err) =>
    logger.warn(`Email worker failed to start: ${err.message}`)
  )

  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`)
  })
}

start().catch((err) => {
  logger.error('Failed to start server:', err)
  process.exit(1)
})

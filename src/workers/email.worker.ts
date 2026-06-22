import { getRabbitChannel, QUEUES } from '../config/rabbitmq'
import { sendWelcomeEmail, WelcomeEmailData } from '../services/email.service'
import { cacheGet, cacheSet } from '../config/redis'
import logger from '../utils/logger'

export const startEmailWorker = async (): Promise<void> => {
  const channel = await getRabbitChannel()
  if (!channel) {
    logger.warn('Email worker not started — RabbitMQ unavailable')
    return
  }

  // Process one message at a time — prevents SMTP overload
  channel.prefetch(1)

  channel.consume(QUEUES.EMAIL_WELCOME, async (msg) => {
    if (!msg) return

    try {
      const data: WelcomeEmailData = JSON.parse(msg.content.toString())

      // Redis dedup — prevent duplicate emails if message requeued
      const dedupKey   = `email:sent:welcome:${data.email}`
      const alreadySent = await cacheGet(dedupKey)

      if (alreadySent) {
        logger.warn(`Duplicate email skipped for: ${data.email}`)
        channel.ack(msg)
        return
      }

      await sendWelcomeEmail(data)

      // Cache 24h — if requeued within 24h, skip
      await cacheSet(dedupKey, '1', 86400)

      channel.ack(msg)
    } catch (err: any) {
      logger.error(`Email worker error: ${err.message}`)
      // nack requeue=false — don't loop forever, move to dead letter
      channel.nack(msg, false, false)
    }
  })

  logger.info(`Email worker listening on: ${QUEUES.EMAIL_WELCOME}`)
}

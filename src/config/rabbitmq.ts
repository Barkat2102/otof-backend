import amqplib from 'amqplib'
import logger from '../utils/logger'

export const QUEUES = {
  EMAIL_WELCOME: 'email.welcome',
} as const

type Channel    = amqplib.Channel
type Connection = Awaited<ReturnType<typeof amqplib.connect>>

let connection: Connection | null = null
let channel:    Channel    | null = null

export const getRabbitChannel = async (): Promise<Channel | null> => {
  if (channel) return channel

  try {
    const url = process.env.RABBITMQ_URL || 'amqp://localhost'
    connection = await amqplib.connect(url)
    channel    = await (connection as any).createChannel()

    await channel!.assertQueue(QUEUES.EMAIL_WELCOME, { durable: true })

    ;(connection as any).on('error', (err: Error) => {
      logger.warn(`RabbitMQ error: ${err.message}`)
      channel = null; connection = null
    })
    ;(connection as any).on('close', () => {
      logger.warn('RabbitMQ connection closed')
      channel = null; connection = null
    })

    logger.info('RabbitMQ connected')
    return channel
  } catch (err: any) {
    logger.warn(`RabbitMQ unavailable: ${err.message} — emails will be sent directly`)
    channel = null; connection = null
    return null
  }
}

export const publishToQueue = async (queue: string, payload: object): Promise<boolean> => {
  try {
    const ch = await getRabbitChannel()
    if (!ch) return false

    ch.sendToQueue(
      queue,
      Buffer.from(JSON.stringify(payload)),
      { persistent: true, contentType: 'application/json' }
    )
    return true
  } catch (err: any) {
    logger.warn(`Failed to publish to queue: ${err.message}`)
    return false
  }
}

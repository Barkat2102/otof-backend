import 'dotenv/config'
import mongoose from 'mongoose'
import { Admin } from '../models/admin.model'
import logger from '../utils/logger'

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/one-team-one-foundation')
  logger.info('Connected to MongoDB')

  const existing = await Admin.findOne({ email: process.env.ADMIN_EMAIL })
  if (existing) {
    logger.info('Admin already exists — skipping seed')
    return
  }

  const admin = await Admin.create({
    email:    process.env.ADMIN_EMAIL    || 'admin@gmail.com',
    password: process.env.ADMIN_PASSWORD || 'admin123@',
    name:     'Administrator',
    role:     'super_admin',
    isActive: true,
  })

  logger.info(`Admin seeded: ${admin.email}`)
}

seed()
  .then(() => { logger.info('Seeding complete'); process.exit(0) })
  .catch((err) => { logger.error('Seeding failed:', err); process.exit(1) })
  .finally(() => mongoose.disconnect())

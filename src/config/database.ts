import mongoose from 'mongoose'
import logger from '../utils/logger'

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/one-team-one-foundation'
  await mongoose.connect(uri)
  logger.info('MongoDB connected successfully')
}

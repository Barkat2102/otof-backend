import { User } from '../models/user.model'
import { publishToQueue, QUEUES } from '../config/rabbitmq'
import { sendWelcomeEmail } from './email.service'
import { cacheGet, cacheSet, cacheDel } from '../config/redis'
import logger from '../utils/logger'

const USER_LIST_CACHE_KEY = 'users:list:page:'
const CACHE_TTL = 60 // 60 seconds

export const UserService = {
  async login(email: string, password: string) {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user) throw { status: 401, message: 'Invalid email or password' }
    if (!user.isActive) throw { status: 403, message: 'Account is inactive. Contact admin.' }

    const isValid = await user.comparePassword(password)
    if (!isValid) throw { status: 401, message: 'Invalid email or password' }

    user.lastLogin = new Date()
    await user.save()

    return { id: user._id, name: user.name, email: user.email, mobile: user.mobile }
  },

  async create(data: { name: string; email: string; mobile: string; password: string }) {
    // Check duplicates in parallel
    const [emailExists, mobileExists] = await Promise.all([
      User.exists({ email: data.email.toLowerCase() }),
      User.exists({ mobile: data.mobile }),
    ])

    if (emailExists) throw { status: 409, message: 'Email already registered' }
    if (mobileExists) throw { status: 409, message: 'Mobile number already registered' }

    const user = await User.create(data)

    // Invalidate list cache on new user
    await cacheSet(`${USER_LIST_CACHE_KEY}1`, '', 1)

    // Email payload
    const emailPayload = {
      name:     user.name,
      email:    user.email,
      mobile:   user.mobile,
      password: data.password, // plain — before hashing saved in DB
    }

    // Try RabbitMQ first, fallback to direct send
    const queued = await publishToQueue(QUEUES.EMAIL_WELCOME, emailPayload)
    if (!queued) {
      // Fallback — send directly if RabbitMQ unavailable
      sendWelcomeEmail(emailPayload).catch((err) =>
        logger.error(`Direct email fallback failed: ${err.message}`)
      )
    }

    return {
      id:        user._id,
      name:      user.name,
      email:     user.email,
      mobile:    user.mobile,
      isActive:  user.isActive,
      createdAt: user.createdAt,
    }
  },

  async update(userId: string, data: { name?: string; mobile?: string }) {
    const user = await User.findById(userId)
    if (!user) throw { status: 404, message: 'User not found' }

    // Check mobile conflict if changing
    if (data.mobile && data.mobile !== user.mobile) {
      const exists = await User.exists({ mobile: data.mobile, _id: { $ne: userId } })
      if (exists) throw { status: 409, message: 'Mobile number already registered' }
    }

    if (data.name)   user.name   = data.name
    if (data.mobile) user.mobile = data.mobile
    await user.save()

    // Invalidate cache
    await cacheSet(`${USER_LIST_CACHE_KEY}1`, '', 1)

    return { id: user._id, name: user.name, email: user.email, mobile: user.mobile, isActive: user.isActive, createdAt: user.createdAt }
  },

  async remove(userId: string) {
    const user = await User.findByIdAndDelete(userId)
    if (!user) throw { status: 404, message: 'User not found' }

    // Clear list cache + email dedup key so same email can be re-registered
    await Promise.all([
      cacheSet(`${USER_LIST_CACHE_KEY}1`, '', 1),
      cacheDel(`email:sent:welcome:${user.email}`),
    ])

    logger.info(`User permanently deleted: ${user.email}`)
    return { id: user._id, name: user.name, email: user.email }
  },

  async list(page = 1, limit = 10) {
    const cacheKey = `${USER_LIST_CACHE_KEY}${page}:${limit}`

    // Try Redis cache first
    const cached = await cacheGet(cacheKey)
    if (cached) {
      logger.info(`Cache hit: ${cacheKey}`)
      return JSON.parse(cached)
    }

    const skip = (page - 1) * limit

    // Parallel fetch — count + data
    const [total, users] = await Promise.all([
      User.countDocuments({ isActive: true }),
      User.find({ isActive: true })
        .select('name email mobile isActive createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ])

    const result = {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }

    // Cache result
    await cacheSet(cacheKey, JSON.stringify(result), CACHE_TTL)

    return result
  },
}

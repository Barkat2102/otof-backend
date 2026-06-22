import { Achiever } from '../models/achiever.model'

export const AchieverService = {
  async assign(data: {
    userId: string; projectId?: string
    title: string; badge: string; reason: string
  }) {
    return await Achiever.create(data)
  },

  async list() {
    return await Achiever.find()
      .populate('userId', 'name email')
      .populate('projectId', 'title')
      .sort({ awardedAt: -1 })
      .lean()
  },

  async listForUser(userId: string) {
    return await Achiever.find({ userId })
      .populate('projectId', 'title')
      .sort({ awardedAt: -1 })
      .lean()
  },

  async remove(id: string) {
    const a = await Achiever.findByIdAndDelete(id)
    if (!a) throw { status: 404, message: 'Achiever not found' }
    return a
  },
}

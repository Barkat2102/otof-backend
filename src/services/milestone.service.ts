import { Milestone } from '../models/milestone.model'

export const MilestoneService = {
  async create(data: {
    projectId: string; title: string; description?: string
    targetValue: number; unit?: string; dueDate: string
  }) {
    return await Milestone.create(data)
  },

  async listByProject(projectId: string) {
    return await Milestone.find({ projectId }).sort({ createdAt: 1 }).lean()
  },

  async update(id: string, data: Partial<{
    title: string; description: string
    targetValue: number; currentValue: number
    unit: string; dueDate: string
  }>) {
    const milestone = await Milestone.findById(id)
    if (!milestone) throw { status: 404, message: 'Milestone not found' }

    Object.assign(milestone, data)
    await milestone.save() // triggers pre-save for auto status
    return milestone
  },

  async remove(id: string) {
    const m = await Milestone.findByIdAndDelete(id)
    if (!m) throw { status: 404, message: 'Milestone not found' }
    return m
  },
}

import { Project } from '../models/project.model'
import { Milestone } from '../models/milestone.model'

type ProjectData = {
  title: string; description: string; category: string
  targetAmount: number; startDate: string; endDate: string
  status: string; assignedUsers: string[]
}

type ProjectUpdate = Partial<{
  title: string; description: string; category: string
  targetAmount: number; raisedAmount: number
  startDate: string; endDate: string
  status: string; assignedUsers: string[]
}>

export const ProjectService: {
  create(data: ProjectData): Promise<any>
  list(): Promise<any[]>
  getById(id: string): Promise<any>
  update(id: string, data: ProjectUpdate): Promise<any>
  remove(id: string): Promise<any>
  listForUser(userId: string): Promise<any[]>
} = {
  async create(data: ProjectData) {
    return await Project.create(data)
  },

  async list() {
    const projects = await Project.find()
      .populate('assignedUsers', 'name email')
      .sort({ createdAt: -1 })
      .lean()

    // Attach progress to each project
    return Promise.all(projects.map(async (p) => {
      const progress = p.targetAmount > 0
        ? Math.min(100, Math.round((p.raisedAmount / p.targetAmount) * 100))
        : 0
      return { ...p, progress }
    }))
  },

  async getById(id: string) {
    const project = await Project.findById(id)
      .populate('assignedUsers', 'name email mobile')
      .lean()
    if (!project) throw { status: 404, message: 'Project not found' }

    const milestones = await Milestone.find({ projectId: id }).lean()
    const progress = project.targetAmount > 0
      ? Math.min(100, Math.round((project.raisedAmount / project.targetAmount) * 100))
      : 0

    return { ...project, milestones, progress }
  },

  async update(id: string, data: Partial<{
    title: string; description: string; category: string
    targetAmount: number; raisedAmount: number
    startDate: string; endDate: string
    status: string; assignedUsers: string[]
  }>) {
    const project = await Project.findByIdAndUpdate(id, data, { new: true })
    if (!project) throw { status: 404, message: 'Project not found' }
    return project
  },

  async remove(id: string) {
    const project = await Project.findByIdAndDelete(id)
    if (!project) throw { status: 404, message: 'Project not found' }
    await Milestone.deleteMany({ projectId: id })
    return project
  },

  // For client — only projects assigned to a user
  async listForUser(userId: string) {
    const projects = await Project.find({ assignedUsers: userId })
      .select('title description category targetAmount raisedAmount status startDate endDate')
      .lean()

    return projects.map(p => ({
      ...p,
      progress: p.targetAmount > 0
        ? Math.min(100, Math.round((p.raisedAmount / p.targetAmount) * 100))
        : 0,
    }))
  },
}

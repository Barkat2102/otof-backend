import { Response } from 'express'
import asyncHandler from 'express-async-handler'
import { ProjectService } from '../services/project.service'
import { AuthRequest } from '../types/express.d'

export const ProjectController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { title, description, category, targetAmount, startDate, endDate, status, assignedUsers } = req.body
    if (!title || !description || !category || !targetAmount || !startDate || !endDate) {
      res.status(400).json({ message: 'All fields are required' }); return
    }
    const project = await ProjectService.create({ title, description, category, targetAmount, startDate, endDate, status: status || 'upcoming', assignedUsers: assignedUsers || [] })
    res.status(201).json({ message: 'Project created', project })
  }),

  list: asyncHandler(async (_req: AuthRequest, res: Response) => {
    const projects = await ProjectService.list()
    res.json({ projects })
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const project = await ProjectService.getById(req.params.id)
    res.json({ project })
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const project = await ProjectService.update(req.params.id, req.body)
    res.json({ message: 'Project updated', project })
  }),

  remove: asyncHandler(async (req: AuthRequest, res: Response) => {
    await ProjectService.remove(req.params.id)
    res.json({ message: 'Project deleted' })
  }),

  // Client — user's projects
  myProjects: asyncHandler(async (req: AuthRequest, res: Response) => {
    const projects = await ProjectService.listForUser(req.user!.userId!)
    res.json({ projects })
  }),
}

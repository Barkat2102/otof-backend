import { Response } from 'express'
import asyncHandler from 'express-async-handler'
import { MilestoneService } from '../services/milestone.service'
import { AchieverService } from '../services/achiever.service'
import { AuthRequest } from '../types/express.d'

export const MilestoneController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { projectId, title, description, targetValue, unit, dueDate } = req.body
    if (!projectId || !title || !targetValue || !dueDate) {
      res.status(400).json({ message: 'projectId, title, targetValue, dueDate required' }); return
    }
    const milestone = await MilestoneService.create({ projectId, title, description, targetValue, unit, dueDate })
    res.status(201).json({ message: 'Milestone created', milestone })
  }),

  listByProject: asyncHandler(async (req: AuthRequest, res: Response) => {
    const milestones = await MilestoneService.listByProject(req.params.projectId)
    res.json({ milestones })
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const milestone = await MilestoneService.update(req.params.id, req.body)
    res.json({ message: 'Milestone updated', milestone })
  }),

  remove: asyncHandler(async (req: AuthRequest, res: Response) => {
    await MilestoneService.remove(req.params.id)
    res.json({ message: 'Milestone deleted' })
  }),
}

export const AchieverController = {
  assign: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { userId, projectId, title, badge, reason } = req.body
    if (!userId || !title || !badge || !reason) {
      res.status(400).json({ message: 'userId, title, badge, reason required' }); return
    }
    const achiever = await AchieverService.assign({ userId, projectId, title, badge, reason })
    res.status(201).json({ message: 'Badge assigned', achiever })
  }),

  list: asyncHandler(async (_req: AuthRequest, res: Response) => {
    const achievers = await AchieverService.list()
    res.json({ achievers })
  }),

  remove: asyncHandler(async (req: AuthRequest, res: Response) => {
    await AchieverService.remove(req.params.id)
    res.json({ message: 'Achiever removed' })
  }),

  // Client — user's own achievements
  myAchievements: asyncHandler(async (req: AuthRequest, res: Response) => {
    const achievers = await AchieverService.listForUser(req.user!.userId!)
    res.json({ achievers })
  }),
}

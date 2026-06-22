import { Router, Request, Response } from 'express'
import { Project }     from '../models/project.model'
import { Achiever }    from '../models/achiever.model'
import { OrgSettings } from '../models/orgSettings.model'

const router = Router()

// Public projects list (no auth)
router.get('/projects', async (_req: Request, res: Response) => {
  const projects = await Project.find()
    .select('title description category targetAmount raisedAmount status')
    .sort({ createdAt: -1 })
    .lean()
  res.json({ projects })
})

// Public achievers list (no auth)
router.get('/achievers', async (_req: Request, res: Response) => {
  const achievers = await Achiever.find()
    .populate('userId', 'name')
    .populate('projectId', 'title')
    .sort({ awardedAt: -1 })
    .lean()
  res.json({ achievers })
})

// Public org settings (no auth)
router.get('/settings', async (_req: Request, res: Response) => {
  let settings = await OrgSettings.findOne().lean()
  if (!settings) settings = {} as any
  res.json(settings)
})

export default router

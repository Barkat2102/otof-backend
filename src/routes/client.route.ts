import { Router } from 'express'
import { ProjectController } from '../controllers/project.controller'
import { AchieverController } from '../controllers/milestone-achiever.controller'
import { MilestoneService } from '../services/milestone.service'
import { authenticateUser } from '../middleware/user-auth.middleware'
import asyncHandler from 'express-async-handler'

const router = Router()
router.use(authenticateUser)

// User's assigned projects with progress
router.get('/my-projects',  ProjectController.myProjects)

// Milestones for a project
router.get('/milestones/:projectId', asyncHandler(async (req, res) => {
  const milestones = await MilestoneService.listByProject(req.params.projectId)
  res.json({ milestones })
}))

// User's achievements
router.get('/my-achievements', AchieverController.myAchievements)

export default router

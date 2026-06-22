import { Router } from 'express'
import { ProjectController } from '../controllers/project.controller'
import { MilestoneController, AchieverController } from '../controllers/milestone-achiever.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()
router.use(authenticate) // all admin routes protected

// Projects
router.post('/projects',          ProjectController.create)
router.get('/projects',           ProjectController.list)
router.get('/projects/:id',       ProjectController.getById)
router.put('/projects/:id',       ProjectController.update)
router.delete('/projects/:id',    ProjectController.remove)

// Milestones
router.post('/milestones',                        MilestoneController.create)
router.get('/milestones/project/:projectId',      MilestoneController.listByProject)
router.put('/milestones/:id',                     MilestoneController.update)
router.delete('/milestones/:id',                  MilestoneController.remove)

// Achievers
router.post('/achievers',         AchieverController.assign)
router.get('/achievers',          AchieverController.list)
router.delete('/achievers/:id',   AchieverController.remove)

export default router

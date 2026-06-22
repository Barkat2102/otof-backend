import { Router } from 'express'
import { UserAuthController } from '../controllers/user-auth.controller'
import { authenticateUser } from '../middleware/user-auth.middleware'

const router = Router()

router.post('/login',   UserAuthController.login)
router.post('/logout',  authenticateUser, UserAuthController.logout)
router.post('/refresh', UserAuthController.refresh)
router.get('/profile',  authenticateUser, UserAuthController.profile)

export default router

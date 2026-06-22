import { Router } from 'express'
import { AuthController } from '../controllers/auth.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

router.post('/login',   AuthController.login)
router.post('/refresh', AuthController.refresh)
router.post('/logout',  authenticate, AuthController.logout)
router.get('/profile',  authenticate, AuthController.profile)

export default router

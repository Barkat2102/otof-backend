import { Router } from 'express'
import { UserController } from '../controllers/user.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

// All user routes require admin authentication
router.use(authenticate)

router.post('/',      UserController.create)
router.get('/',       UserController.list)
router.put('/:id',    UserController.update)
router.delete('/:id', UserController.remove)

export default router

import { Router, Request, Response } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import { OrgSettings } from '../models/orgSettings.model'
import { User } from '../models/user.model'

const router = Router()
router.use(authenticate)

// GET org settings (returns existing or creates default)
router.get('/org', async (_req: Request, res: Response) => {
  let settings = await OrgSettings.findOne()
  if (!settings) settings = await OrgSettings.create({})
  res.json(settings)
})

// PUT org settings
router.put('/org', async (req: Request, res: Response) => {
  const allowed = [
    'organizationName', 'logo', 'contactEmail', 'contactPhone',
    'address', 'websiteUrl', 'facebook', 'instagram', 'twitter',
    'linkedin', 'youtube', 'mission',
    'upiId', 'qrCode', 'bankAccountName', 'bankAccountNumber',
    'bankIfsc', 'bankName', 'bankBranch',
  ]
  const update: Record<string, string> = {}
  allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k] })

  let settings = await OrgSettings.findOne()
  if (!settings) settings = await OrgSettings.create(update)
  else { Object.assign(settings, update); await settings.save() }

  res.json(settings)
})

// GET all users (for password change dropdown)
router.get('/users', async (_req: Request, res: Response) => {
  const users = await User.find({}, 'name email mobile isActive').lean()
  res.json(users)
})

// PUT change user password by admin
router.put('/users/:id/password', async (req: Request, res: Response) => {
  const { newPassword } = req.body
  if (!newPassword || newPassword.length < 6)
    return res.status(400).json({ message: 'Password must be at least 6 characters' })

  const user = await User.findById(req.params.id).select('+password')
  if (!user) return res.status(404).json({ message: 'User not found' })

  // Just set plain password — pre('save') hook in user.model will hash it
  user.password = newPassword
  await user.save({ validateBeforeSave: false })

  res.json({ message: 'Password updated successfully' })
})

export default router

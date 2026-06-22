import { Response } from 'express'
import asyncHandler from 'express-async-handler'
import { UserService } from '../services/user.service'
import { AuthRequest } from '../types/express.d'

export const UserController = {
  // POST /api/users
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, email, mobile, password } = req.body

    if (!name || !email || !mobile || !password) {
      res.status(400).json({ message: 'Name, email, mobile and password are required' })
      return
    }

    const user = await UserService.create({ name, email, mobile, password })
    res.status(201).json({ message: 'User created successfully', user })
  }),

  // GET /api/users?page=1&limit=10
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const page  = Math.max(1, parseInt(req.query.page  as string) || 1)
    const limit = Math.min(50, parseInt(req.query.limit as string) || 10)

    const result = await UserService.list(page, limit)
    res.json(result)
  }),

  // PUT /api/users/:id
  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params
    const { name, mobile } = req.body
    if (!name && !mobile) {
      res.status(400).json({ message: 'Provide name or mobile to update' })
      return
    }
    const user = await UserService.update(id, { name, mobile })
    res.json({ message: 'User updated successfully', user })
  }),

  // DELETE /api/users/:id
  remove: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params
    if (!id || id === 'undefined') {
      res.status(400).json({ message: 'Valid user ID is required' })
      return
    }
    const result = await UserService.remove(id)
    res.json({ message: `User "${result.name}" deleted successfully` })
  }),
}

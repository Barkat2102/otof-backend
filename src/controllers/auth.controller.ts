import { Request, Response } from 'express'
import asyncHandler from 'express-async-handler'
import { AuthService } from '../services/auth.service'
import { AuthRequest } from '../types/express.d'
import { COOKIE_OPTIONS, TOKEN_MAX_AGE } from '../config/cookie'
import logger from '../utils/logger'

const setTokenCookies = (res: Response, tokens: { accessToken: string; refreshToken: string; rotationToken: string }) => {
  res.cookie('accessToken',   tokens.accessToken,   { ...COOKIE_OPTIONS, maxAge: TOKEN_MAX_AGE.access })
  res.cookie('refreshToken',  tokens.refreshToken,  { ...COOKIE_OPTIONS, maxAge: TOKEN_MAX_AGE.refresh })
  res.cookie('rotationToken', tokens.rotationToken, { ...COOKIE_OPTIONS, maxAge: TOKEN_MAX_AGE.rotation })
}

const clearTokenCookies = (res: Response) => {
  const clear = { ...COOKIE_OPTIONS, maxAge: 0 }
  res.cookie('accessToken',   '', clear)
  res.cookie('refreshToken',  '', clear)
  res.cookie('rotationToken', '', clear)
}

export const AuthController = {
  // POST /api/auth/login
  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body
    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required' })
      return
    }

    const { admin, tokens } = await AuthService.login(email, password)
    setTokenCookies(res, tokens)

    logger.info(`Admin logged in: ${email}`)
    res.json({ admin })
  }),

  // POST /api/auth/refresh
  refresh: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken
    if (!refreshToken) {
      res.status(401).json({ message: 'No refresh token' })
      return
    }

    const tokens = await AuthService.refresh(refreshToken)
    setTokenCookies(res, tokens)

    logger.info('Token refreshed')
    res.json({ message: 'Token refreshed' })
  }),

  // POST /api/auth/logout
  logout: asyncHandler(async (req: AuthRequest, res: Response) => {
    clearTokenCookies(res)
    logger.info(`Admin logged out: ${req.admin?.email}`)
    res.json({ message: 'Logout successful' })
  }),

  // GET /api/auth/profile
  profile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const admin = await AuthService.getProfile(req.admin!.adminId!)
    res.json(admin)
  }),
}

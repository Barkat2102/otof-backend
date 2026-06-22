import { Request, Response } from 'express'
import asyncHandler from 'express-async-handler'
import { UserService } from '../services/user.service'
import { TokenService } from '../services/token.service'
import { AuthRequest } from '../types/express.d'
import { COOKIE_OPTIONS, TOKEN_MAX_AGE } from '../config/cookie'
import logger from '../utils/logger'

const setUserCookies = (res: Response, tokens: { accessToken: string; refreshToken: string; rotationToken: string }) => {
  res.cookie('userAccessToken',   tokens.accessToken,   { ...COOKIE_OPTIONS, maxAge: TOKEN_MAX_AGE.access })
  res.cookie('userRefreshToken',  tokens.refreshToken,  { ...COOKIE_OPTIONS, maxAge: TOKEN_MAX_AGE.refresh })
  res.cookie('userRotationToken', tokens.rotationToken, { ...COOKIE_OPTIONS, maxAge: TOKEN_MAX_AGE.rotation })
}

const clearUserCookies = (res: Response) => {
  const clear = { ...COOKIE_OPTIONS, maxAge: 0 }
  res.cookie('userAccessToken',   '', clear)
  res.cookie('userRefreshToken',  '', clear)
  res.cookie('userRotationToken', '', clear)
}

export const UserAuthController = {
  // POST /api/user-auth/login
  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body
    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required' })
      return
    }

    const user = await UserService.login(email, password)
    const payload = { userId: user.id.toString(), email: user.email }

    setUserCookies(res, {
      accessToken:   TokenService.generateAccessToken(payload),
      refreshToken:  TokenService.generateRefreshToken(payload),
      rotationToken: TokenService.generateRotationToken(payload),
    })

    logger.info(`User logged in: ${user.email}`)
    res.json({ user })
  }),

  // POST /api/user-auth/logout
  logout: asyncHandler(async (req: AuthRequest, res: Response) => {
    clearUserCookies(res)
    logger.info(`User logged out: ${req.user?.email}`)
    res.json({ message: 'Logout successful' })
  }),

  // POST /api/user-auth/refresh
  refresh: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.userRefreshToken
    if (!refreshToken) {
      res.status(401).json({ message: 'No refresh token' })
      return
    }

    const payload = TokenService.verifyRefreshToken(refreshToken)
    if (!payload) {
      res.status(401).json({ message: 'Invalid refresh token' })
      return
    }

    const newPayload = { userId: payload.userId!, email: payload.email }
    setUserCookies(res, {
      accessToken:   TokenService.generateAccessToken(newPayload),
      refreshToken:  TokenService.generateRefreshToken(newPayload),
      rotationToken: TokenService.generateRotationToken(newPayload),
    })

    res.json({ message: 'Token refreshed' })
  }),

  // GET /api/user-auth/profile
  profile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { User } = await import('../models/user.model')
    const user = await User.findById(req.user!.userId)
    if (!user) {
      res.status(404).json({ message: 'User not found' })
      return
    }
    res.json({ id: user._id, name: user.name, email: user.email, mobile: user.mobile })
  }),
}

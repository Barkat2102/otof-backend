import { Response, NextFunction } from 'express'
import { TokenService } from '../services/token.service'
import { AuthRequest } from '../types/express.d'
import logger from '../utils/logger'

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.cookies?.accessToken

  if (!token) {
    logger.warn('No access token in cookies')
    return res.status(401).json({ message: 'Not authenticated' })
  }

  const payload = TokenService.verifyAccessToken(token)
  if (!payload) {
    logger.warn('Invalid or expired access token')
    return res.status(401).json({ message: 'Invalid or expired token' })
  }

  req.admin = payload
  next()
}

import { Response, NextFunction } from 'express'
import { TokenService } from '../services/token.service'
import { AuthRequest } from '../types/express.d'
import logger from '../utils/logger'

export const authenticateUser = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.cookies?.userAccessToken

  if (!token) {
    logger.warn('No user access token in cookies')
    return res.status(401).json({ message: 'Not authenticated' })
  }

  const payload = TokenService.verifyAccessToken(token)
  if (!payload || !payload.userId) {
    logger.warn('Invalid or expired user access token')
    return res.status(401).json({ message: 'Invalid or expired token' })
  }

  req.user = payload
  next()
}

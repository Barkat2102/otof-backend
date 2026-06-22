import jwt from 'jsonwebtoken'
import { TokenPayload } from '../types/express.d'

const sign = (payload: TokenPayload, secret: string, expiresIn: string): string =>
  jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions)

const verify = (token: string, secret: string): TokenPayload | null => {
  try {
    return jwt.verify(token, secret) as TokenPayload
  } catch {
    return null
  }
}

export const TokenService = {
  generateAccessToken: (payload: TokenPayload) =>
    sign(payload, process.env.ACCESS_TOKEN_SECRET!, process.env.ACCESS_TOKEN_EXPIRY || '15m'),

  generateRefreshToken: (payload: TokenPayload) =>
    sign(payload, process.env.REFRESH_TOKEN_SECRET!, process.env.REFRESH_TOKEN_EXPIRY || '7d'),

  generateRotationToken: (payload: TokenPayload) =>
    sign(payload, process.env.ROTATION_TOKEN_SECRET!, process.env.ROTATION_TOKEN_EXPIRY || '30d'),

  verifyAccessToken: (token: string) =>
    verify(token, process.env.ACCESS_TOKEN_SECRET!),

  verifyRefreshToken: (token: string) =>
    verify(token, process.env.REFRESH_TOKEN_SECRET!),

  verifyRotationToken: (token: string) =>
    verify(token, process.env.ROTATION_TOKEN_SECRET!),
}

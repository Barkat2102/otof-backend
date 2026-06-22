import { Request } from 'express'

export interface TokenPayload {
  adminId?: string
  userId?:  string
  email:    string
}

export interface AuthRequest extends Request {
  admin?: TokenPayload
  user?:  TokenPayload
}

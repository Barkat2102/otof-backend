import { Admin } from '../models/admin.model'
import { TokenService } from './token.service'
import { TokenPayload } from '../types/express.d'

interface LoginResult {
  admin: { id: unknown; email: string; name: string; role: string }
  tokens: { accessToken: string; refreshToken: string; rotationToken: string }
}

export const AuthService = {
  async login(email: string, password: string): Promise<LoginResult> {
    const admin = await Admin.findOne({ email }).select('+password')

    if (!admin) throw { status: 401, message: 'Invalid email or password' }
    if (!admin.isActive) throw { status: 403, message: 'Admin account is inactive' }

    const isValid = await admin.comparePassword(password)
    if (!isValid) throw { status: 401, message: 'Invalid email or password' }

    admin.lastLogin = new Date()
    await admin.save()

    const payload: TokenPayload = { adminId: admin._id.toString(), email: admin.email }

    return {
      admin: { id: admin._id, email: admin.email, name: admin.name, role: admin.role },
      tokens: {
        accessToken:   TokenService.generateAccessToken(payload),
        refreshToken:  TokenService.generateRefreshToken(payload),
        rotationToken: TokenService.generateRotationToken(payload),
      },
    }
  },

  async refresh(refreshToken: string) {
    const payload = TokenService.verifyRefreshToken(refreshToken)
    if (!payload) throw { status: 401, message: 'Invalid refresh token' }

    const newPayload: TokenPayload = { adminId: payload.adminId, email: payload.email }
    return {
      accessToken:   TokenService.generateAccessToken(newPayload),
      refreshToken:  TokenService.generateRefreshToken(newPayload),
      rotationToken: TokenService.generateRotationToken(newPayload),
    }
  },

  async getProfile(adminId: string) {
    const admin = await Admin.findById(adminId)
    if (!admin) throw { status: 404, message: 'Admin not found' }

    return {
      id: admin._id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      isActive: admin.isActive,
      lastLogin: admin.lastLogin,
    }
  },
}

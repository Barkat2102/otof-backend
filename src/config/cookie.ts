const IS_PROD = process.env.NODE_ENV === 'production'

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: (IS_PROD ? 'strict' : 'lax') as 'strict' | 'lax',
  path: '/',
}

export const TOKEN_MAX_AGE = {
  access:   15 * 60 * 1000,            // 15 minutes
  refresh:  7  * 24 * 60 * 60 * 1000,  // 7 days
  rotation: 30 * 24 * 60 * 60 * 1000,  // 30 days
}

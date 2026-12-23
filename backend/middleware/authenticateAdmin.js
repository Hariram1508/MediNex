import Admin from '../models/Admin.js'
import { verifyAccessToken } from '../config/jwt.js'

const unauthorized = (res) => res.status(401).json({
  success: false,
  message: 'Authentication required.'
})

export const authenticateAdmin = async (req, res, next) => {
  const authorization = req.headers.authorization || ''
  const match = authorization.match(/^Bearer\s+(.+)$/i)

  if (!match) return unauthorized(res)

  try {
    const payload = verifyAccessToken(match[1])

    if (!payload.sub || payload.role !== 'admin') {
      return unauthorized(res)
    }

    const admin = await Admin.findById(payload.sub)
      .select('_id email role +tokenVersion')
      .lean()

    if (
      !admin ||
      admin.role !== 'admin' ||
      (payload.tokenVersion || 0) !== (admin.tokenVersion || 0)
    ) {
      return unauthorized(res)
    }

    req.admin = {
      id: admin._id.toString(),
      email: admin.email,
      role: admin.role
    }
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return unauthorized(res)
    }

    next(error)
  }
}

import bcrypt from 'bcryptjs'
import Admin from '../models/Admin.js'
import { issueAccessToken } from '../config/jwt.js'

const passwordMinLength = 12

export const login = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : ''
    const password = typeof req.body?.password === 'string'
      ? req.body.password
      : ''

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      })
    }

    const admin = await Admin.findOne({ email }).select('+password +tokenVersion')
    const passwordMatches = admin
      ? await bcrypt.compare(password, admin.password)
      : false

    if (!passwordMatches || admin.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      })
    }

    const token = issueAccessToken(admin)
    res.json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          email: admin.email,
          role: admin.role
        }
      }
    })
  } catch (error) {
    next(error)
  }
}

export const changePassword = async (req, res, next) => {
  try {
    const currentPassword = typeof req.body?.currentPassword === 'string'
      ? req.body.currentPassword
      : ''
    const newPassword = typeof req.body?.newPassword === 'string'
      ? req.body.newPassword
      : ''

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.'
      })
    }

    if (newPassword.length < passwordMinLength) {
      return res.status(400).json({
        success: false,
        message: `New password must contain at least ${passwordMinLength} characters.`
      })
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from the current password.'
      })
    }

    const admin = await Admin.findById(req.admin.id).select('+password +tokenVersion')
    if (!admin || !await bcrypt.compare(currentPassword, admin.password)) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.'
      })
    }

    admin.password = await bcrypt.hash(newPassword, 12)
    admin.tokenVersion += 1
    await admin.save()

    res.json({
      success: true,
      message: 'Password updated. Sign in again with your new password.'
    })
  } catch (error) {
    next(error)
  }
}

export const getCurrentAdmin = (req, res) => {
  res.json({ success: true, data: req.admin })
}

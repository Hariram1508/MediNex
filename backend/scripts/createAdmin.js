import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import Admin from '../models/Admin.js'

dotenv.config()

const createAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before provisioning an admin.')
  }

  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters.')
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI must be configured before provisioning an admin.')
  }

  await mongoose.connect(process.env.MONGO_URI)
  const hash = await bcrypt.hash(password, 12)
  const existingAdmin = await Admin.findOne({ email }).select('+tokenVersion')

  await Admin.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        password: hash,
        role: 'admin',
        tokenVersion: (existingAdmin?.tokenVersion || 0) + 1
      }
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  )

  console.log(`Admin account provisioned for ${email}.`)
}

try {
  await createAdmin()
} catch (error) {
  console.error(`Admin provisioning failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}

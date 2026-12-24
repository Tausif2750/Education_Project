import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDatabase } from '../src/config/db.js'
import { hashPassword } from '../src/controllers/authController.js'
import User from '../src/models/User.js'

const email = process.env.ADMIN_EMAIL
const name = process.env.ADMIN_NAME
const password = process.env.ADMIN_PASSWORD
const role = process.env.ADMIN_ROLE || 'Admin'

if (!email || !name || !password || !['Admin', 'Teacher'].includes(role)) {
  console.error('Set ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD, and ADMIN_ROLE in server/.env first.')
  process.exit(1)
}

try {
  await connectDatabase()
  const normalizedEmail = email.trim().toLowerCase()
  if (await User.exists({ email: normalizedEmail })) {
    throw new Error('A user with this email already exists')
  }
  const credentials = await hashPassword(password)
  await User.create({ email: normalizedEmail, name: name.trim(), role, ...credentials })
  console.log(`${role} account created for ${normalizedEmail}`)
} catch (error) {
  console.error('User creation failed:', error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}

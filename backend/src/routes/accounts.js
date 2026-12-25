import express from 'express'
import User from '../models/User.js'
import Enrollment from '../models/Enrollment.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { hashPassword } from '../controllers/authController.js'

const router = express.Router()
router.use(requireAuth, requireRole('Admin'))
const managed = { role: { $in: ['Teacher', 'Student'] } }
function summary(u) {
  return { id: String(u._id), name: u.name, email: u.email, role: u.role, teachingPhoto: u.teachingPhoto || '',
    status: u.disabled ? 'Removed' : 'Active' }
}

router.get('/', async (req, res) => {
  const users = await User.find(managed).select('name email role disabled teachingPhoto').sort({ createdAt: -1 })
  const enrollments = await Enrollment.find().select('studentId courseId createdAt').populate('courseId', 'title')
  res.json({ accounts: users.map(summary), enrollments })
})

async function save(req, res) {
  const { name, email, password, role, disabled } = req.body || {}
  const creating = !req.params.id
  const fields = {}
  if (req.body?.teachingPhoto !== undefined) {
    const photo = req.body.teachingPhoto
    if (typeof photo !== 'string' || photo.length > 160000 || (photo && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo)))
      return res.status(400).json({ message: 'Choose a smaller teacher picture' })
    fields.teachingPhoto = photo
  }
  if (creating || name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100)
      return res.status(400).json({ message: 'Enter a name of 2–100 characters' })
    fields.name = name.trim()
  }
  if (creating || email !== undefined) {
    if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim()))
      return res.status(400).json({ message: 'Enter a valid email' })
    fields.email = email.trim().toLowerCase()
  }
  if (creating) {
    if (!managed.role.$in.includes(role)) return res.status(400).json({ message: 'Invalid account type' })
    fields.role = role
  } else {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ message: 'Invalid account' })
    if (typeof disabled === 'boolean') fields.disabled = disabled
  }
  try {
    if (creating || password !== undefined) {
      if (typeof password !== 'string' || password.length < 8 || password.length > 128)
        return res.status(400).json({ message: 'Use 8–128 characters for the password' })
      Object.assign(fields, await hashPassword(password))
    }
    if (!Object.keys(fields).length) return res.status(400).json({ message: 'No changes supplied' })
    const update = { $set: fields }
    if (fields.passwordHash || fields.disabled !== undefined || fields.email) update.$inc = { sessionVersion: 1 }
    const user = creating ? await User.create(fields) : await User.findOneAndUpdate(
      { _id: req.params.id, ...managed }, update, { new: true, runValidators: true })
    if (!user) return res.status(404).json({ message: 'Account unavailable' })
    res.status(creating ? 201 : 200).json({ account: summary(user) })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email already used. Check removed accounts too.' })
    res.status(500).json({ message: 'Unable to save account' })
  }
}
router.post('/', save)
router.patch('/:id', save)
export default router

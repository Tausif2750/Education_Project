import express from 'express'
import { changePassword, getCurrentUser, login, registerStudent, updateCurrentUser } from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.post('/register', registerStudent)
router.post('/login', login)
router.get('/me', requireAuth, getCurrentUser)
router.patch('/me', requireAuth, updateCurrentUser)
router.patch('/password', requireAuth, changePassword)

export default router


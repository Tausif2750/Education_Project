import express from 'express'
import { checkEnrollment } from '../controllers/enrollmentController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = express.Router()

router.get('/:courseId', requireAuth, requireRole('Student'), checkEnrollment)

export default router

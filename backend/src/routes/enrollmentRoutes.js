import express from 'express'
import { myCourses, checkEnrollment } from '../controllers/enrollmentController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = express.Router()

router.get('/', requireAuth, requireRole('Student'), myCourses)
router.get('/:courseId', requireAuth, requireRole('Student'), checkEnrollment)

export default router

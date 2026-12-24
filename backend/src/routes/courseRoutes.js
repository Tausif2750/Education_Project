import express from 'express'
import { createCourse, deleteCourse, getCourse, listCourses, updateCourse } from '../controllers/courseController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = express.Router()

router.get('/', (req, res, next) => {
  if (req.headers.authorization) return requireAuth(req, res, () => listCourses(req, res).catch(next))
  return listCourses(req, res).catch(next)
})
router.get('/:id', (req, res, next) => {
  if (req.headers.authorization) return requireAuth(req, res, () => getCourse(req, res).catch(next))
  return getCourse(req, res).catch(next)
})
router.post('/', requireAuth, requireRole('Admin'), createCourse)
router.put('/:id', requireAuth, requireRole('Admin'), updateCourse)
router.delete('/:id', requireAuth, requireRole('Admin'), deleteCourse)

export default router

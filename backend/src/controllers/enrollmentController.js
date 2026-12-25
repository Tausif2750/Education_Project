import mongoose from 'mongoose'
import Enrollment from '../models/Enrollment.js'

import Course from '../models/Course.js'
import Payment from '../models/Payment.js'
import { withTeachers } from './courseController.js'

export async function myCourses(req, res) {
  const studentId = req.user.sub
  const [rows, pending] = await Promise.all([
    Enrollment.find({ studentId }).sort({ createdAt: -1 }).select('courseId createdAt').lean(),
    Payment.find({ studentId, status: 'pending_verification' }).select('courseId').lean(),
  ])
  const courses = await Course.find({ _id: { $in: rows.map(r => r.courseId) }, published: true })
    .select('title image instructor instructorAvatar teacherId liveUrl').lean()
  const byId = new Map((await withTeachers(courses)).map(c => [String(c._id), c]))
  const joined = rows.flatMap(row => {
    const c = byId.get(String(row.courseId))
    return c ? [{ ...c, id: String(c._id), joinedAt: row.createdAt }] : []
  })
  res.set('Cache-Control', 'private, no-store')
  return res.json({ courses: joined, pending: pending.length, unavailable: rows.length - joined.length })
}

export async function checkEnrollment(req, res) {
  if (!mongoose.isValidObjectId(req.params.courseId)) {
    return res.status(400).json({ message: 'Invalid course ID' })
  }

  try {
    const enrollment = await Enrollment.findOne({
      studentId: req.user.sub,
      courseId: req.params.courseId,
    }).select('_id courseId createdAt')

    return res.json({
      enrolled: Boolean(enrollment),
      enrollment: enrollment
        ? { id: String(enrollment._id), courseId: String(enrollment.courseId), createdAt: enrollment.createdAt }
        : null,
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Unable to check course access' })
  }
}

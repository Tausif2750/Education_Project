import mongoose from 'mongoose'
import Enrollment from '../models/Enrollment.js'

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

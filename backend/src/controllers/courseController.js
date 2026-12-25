import mongoose from 'mongoose'
import Course from '../models/Course.js'
import Payment from '../models/Payment.js'
import Enrollment from '../models/Enrollment.js'

import User from '../models/User.js'

export async function withTeachers(courses) {
  const ids = courses.map(c => c.teacherId).filter(Boolean)
  if (!ids.length) return courses
  const teachers = await User.find({ _id: { $in: ids }, role: 'Teacher', disabled: { $ne: true } })
    .select('name teachingPhoto').lean()
  const byId = new Map(teachers.map(t => [String(t._id), t]))
  return courses.map(c => {
    const t = byId.get(String(c.teacherId))
    return c.teacherId ? { ...c, instructor: t?.name || 'Instructor pending', instructorAvatar: t?.teachingPhoto || '' } : c
  })
}

function courseDto(course) {
  const value = course.toObject ? course.toObject() : course
  return {
    ...value,
    id: String(value._id),
    price: value.priceInPaise / 100,
    priceLabel: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value.priceInPaise / 100),
    status: value.published ? 'Approved' : 'Pending',
  }
}

function courseFields(body) {
  const fields = { ...body }
  if (body.liveUrl !== undefined && typeof body.liveUrl !== 'string') throw new Error('Enter an HTTPS meeting URL')
  if (body.image !== undefined && (typeof body.image !== 'string' || body.image.length > 700000 ||
      (body.image && !/^(https?:\/\/|\/|data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$)/.test(body.image))))
    throw new Error('Choose a smaller course image')
  if (body.teacherId) fields.instructorAvatar = ''
  delete fields.id
  delete fields._id
  delete fields.__v
  delete fields.priceLabel
  delete fields.status
  if (body.price !== undefined) {
    const price = Number(body.price)
    if (!Number.isFinite(price) || price < 1) throw new Error('Course price must be at least 1 rupee')
    fields.priceInPaise = Math.round(price * 100)
  }
  if (body.status !== undefined) {
    fields.published = body.status === 'Approved'
  } else if (body.published !== undefined) {
    fields.published = body.published === true
  }
  delete fields.price
  return fields
}

export async function listCourses(req, res) {
  const filter = req.userRecord?.role === 'Admin' && req.query.all === 'true' ? {} : { published: true }
  const courses = await Course.find(filter).select(req.userRecord?.role === 'Admin' ? '+liveUrl' : '-liveUrl').sort({ createdAt: -1 }).lean()
  return res.json({ courses: await withTeachers(courses.map(courseDto)) })
}

export async function getCourse(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid course ID' })
  const filter = req.userRecord?.role === 'Admin' ? { _id: req.params.id } : { _id: req.params.id, published: true }
  const canJoin = req.userRecord?.role === 'Admin' || (req.userRecord?.role === 'Student' &&
    await Enrollment.exists({ studentId: req.user.sub, courseId: req.params.id }))
  const course = await Course.findOne(filter).select(canJoin ? '+liveUrl' : '-liveUrl')
  if (!course) return res.status(404).json({ message: 'Course not found' })
  return res.json({ course: (await withTeachers([courseDto(course)]))[0] })
}

export async function createCourse(req, res) {
  try {
    const fields = courseFields(req.body)
    const course = await Course.create(fields)
    return res.status(201).json({ course: (await withTeachers([courseDto(course)]))[0] })
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to create course' })
  }
}

export async function updateCourse(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid course ID' })
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, { $set: courseFields(req.body) }, { new: true, runValidators: true }).select('+liveUrl')
    if (!course) return res.status(404).json({ message: 'Course not found' })
    return res.json({ course: (await withTeachers([courseDto(course)]))[0] })
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to update course' })
  }
}

export async function deleteCourse(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid course ID' })
  const hasHistory = await Promise.all([
    Payment.exists({ courseId: req.params.id }),
    Enrollment.exists({ courseId: req.params.id }),
  ])
  if (hasHistory.some(Boolean)) {
    return res.status(409).json({ message: 'This course has payment or enrollment history and cannot be deleted' })
  }
  const course = await Course.findByIdAndDelete(req.params.id)
  if (!course) return res.status(404).json({ message: 'Course not found' })
  return res.json({ deleted: true, id: req.params.id })
}

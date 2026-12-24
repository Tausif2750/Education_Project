import crypto from 'crypto'
import mongoose from 'mongoose'
import Course from '../models/Course.js'
import Payment from '../models/Payment.js'
import Enrollment from '../models/Enrollment.js'

async function ensureEnrollment({ studentId, courseId, paymentId }) {
  try {
    return await Enrollment.findOneAndUpdate(
      { studentId, courseId },
      { $setOnInsert: { studentId, courseId, paymentId } },
      { upsert: true, new: true },
    )
  } catch (error) {
    if (error.code !== 11000) throw error
    return Enrollment.findOne({ studentId, courseId })
  }
}

function toPaymentDetails(payment, course) {
  const payeeUpiId = payment.payeeUpiId?.trim() || process.env.UPI_ID?.trim()
  if (!payeeUpiId) return null

  const payeeName = payment.payeeName?.trim() || process.env.UPI_PAYEE_NAME?.trim() || 'EduManage'
  const params = new URLSearchParams({
    pa: payeeUpiId,
    pn: payeeName,
    am: (payment.amount / 100).toFixed(2),
    cu: 'INR',
    tn: `Course: ${course.title}`.slice(0, 80),
    tr: payment.reference,
  })

  return {
    id: String(payment._id),
    reference: payment.reference,
    amount: payment.amount,
    currency: payment.currency,
    upiId: payeeUpiId,
    payeeName,
    upiUri: `upi://pay?${params.toString()}`,
    status: payment.status,
    courseId: String(payment.courseId),
  }
}

export async function listPayments(req, res) {
  try {
    const filter = req.userRecord.role === 'Admin' ? {} : { studentId: req.user.sub }
    const records = await Payment.find(filter)
      .populate('studentId', 'name email')
      .populate('courseId', 'title')
      .sort({ createdAt: -1 })
      .lean()
    const payments = records.map((payment) => ({
      _id: payment._id,
      reference: payment.reference || String(payment._id),
      utr: payment.utr || '',
      studentId: payment.studentId,
      courseId: payment.courseId,
      amount: payment.amount,
      currency: payment.currency,
      method: 'upi',
      status: payment.status,
      rejectionReason: payment.rejectionReason || '',
      createdAt: payment.createdAt,
      utrSubmittedAt: payment.utrSubmittedAt,
      reviewedAt: payment.reviewedAt,
    }))
    return res.json({ payments })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Unable to load payments' })
  }
}

export async function createPaymentRequest(req, res) {
  try {
    const { courseId } = req.body || {}
    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' })
    }

    const payeeUpiId = process.env.UPI_ID?.trim()
    if (!payeeUpiId) {
      return res.status(503).json({ message: 'UPI_ID is not configured on the server' })
    }

    const course = await Course.findOne({ _id: courseId, published: true })
    if (!course) return res.status(404).json({ message: 'Published course not found' })

    const studentId = req.user.sub
    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(401).json({ message: 'Invalid student identity' })
    }

    const existingEnrollment = await Enrollment.findOne({ studentId, courseId })
    if (existingEnrollment) {
      return res.status(409).json({ message: 'Course is already enrolled' })
    }

    const activePayment = await Payment.findOne({
      studentId,
      courseId,
      status: { $in: ['pending_payment', 'pending_verification'] },
    }).sort({ createdAt: -1 })
    if (activePayment) {
      const details = toPaymentDetails(activePayment, course)
      return res.json({ payment: details })
    }

    const payment = await Payment.create({
      studentId,
      courseId,
      reference: `EDU-${crypto.randomBytes(12).toString('hex').toUpperCase()}`,
      payeeUpiId,
      payeeName: process.env.UPI_PAYEE_NAME?.trim() || 'EduManage',
      amount: course.priceInPaise,
      currency: 'INR',
      method: 'upi',
      status: 'pending_payment',
    })

    return res.status(201).json({ payment: toPaymentDetails(payment, course) })
  } catch (error) {
    console.error(error)
    if (error.code === 11000) {
      return res.status(409).json({ message: 'A payment request with this reference already exists' })
    }
    return res.status(500).json({ message: 'Unable to create UPI payment request' })
  }
}

export async function submitUtr(req, res) {
  const { paymentId } = req.params
  const utr = String(req.body?.utr || '').trim().toUpperCase()
  if (!mongoose.isValidObjectId(paymentId)) {
    return res.status(400).json({ message: 'Invalid payment ID' })
  }
  if (!/^[A-Z0-9/-]{6,40}$/.test(utr)) {
    return res.status(400).json({ message: 'Enter a valid UPI transaction reference (UTR)' })
  }

  try {
    const payment = await Payment.findOne({ _id: paymentId, studentId: req.user.sub })
    if (!payment) return res.status(404).json({ message: 'Payment request not found' })
    if (payment.status === 'pending_verification' && payment.utr === utr) {
      return res.json({ submitted: true, status: payment.status })
    }
    if (payment.status !== 'pending_payment') {
      return res.status(409).json({ message: 'This payment request can no longer accept a UTR' })
    }

    const submitted = await Payment.findOneAndUpdate(
      { _id: payment._id, studentId: req.user.sub, status: 'pending_payment' },
      { $set: { utr, status: 'pending_verification', utrSubmittedAt: new Date() } },
      { new: true, runValidators: true },
    )
    if (!submitted) {
      return res.status(409).json({ message: 'This payment request was already submitted or reviewed' })
    }
    return res.json({ submitted: true, status: submitted.status })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'This UTR has already been submitted' })
    }
    console.error(error)
    return res.status(500).json({ message: 'Unable to submit UPI reference' })
  }
}

export async function reviewPayment(req, res) {
  const { paymentId } = req.params
  const action = String(req.body?.action || '').toLowerCase()
  if (!mongoose.isValidObjectId(paymentId)) {
    return res.status(400).json({ message: 'Invalid payment ID' })
  }
  if (!['approve', 'reject'].includes(action)) {
    return res.status(400).json({ message: 'Action must be approve or reject' })
  }

  try {
    const payment = await Payment.findById(paymentId)
    if (!payment) return res.status(404).json({ message: 'Payment not found' })

    if (payment.status === 'verified') {
      const enrollment = await ensureEnrollment({
        studentId: payment.studentId,
        courseId: payment.courseId,
        paymentId: payment._id,
      })
      return res.json({ approved: true, alreadyProcessed: true, enrollmentId: enrollment?._id || null })
    }

    if (payment.status !== 'pending_verification' || !payment.utr) {
      return res.status(409).json({ message: 'Only submitted UPI payments can be reviewed' })
    }

    const nextStatus = action === 'approve' ? 'verified' : 'rejected'
    const reviewed = await Payment.findOneAndUpdate(
      { _id: payment._id, status: 'pending_verification', utr: payment.utr },
      {
        $set: {
          status: nextStatus,
          reviewedBy: req.user.sub,
          reviewedAt: new Date(),
          rejectionReason: action === 'reject' ? String(req.body?.reason || '').trim().slice(0, 250) : '',
        },
      },
      { new: true, runValidators: true },
    )
    if (!reviewed) {
      return res.status(409).json({ message: 'This payment was already reviewed' })
    }

    if (action === 'reject') return res.json({ approved: false, status: reviewed.status })

    const enrollment = await ensureEnrollment({
      studentId: reviewed.studentId,
      courseId: reviewed.courseId,
      paymentId: reviewed._id,
    })
    return res.json({ approved: true, enrollmentId: enrollment._id })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Unable to review UPI payment' })
  }
}

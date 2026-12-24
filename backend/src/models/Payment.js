import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    reference: { type: String, required: true, unique: true, index: true },
    payeeUpiId: { type: String, required: true, trim: true },
    payeeName: { type: String, required: true, trim: true },
    utr: { type: String, uppercase: true, trim: true, unique: true, sparse: true, index: true },
    amount: { type: Number, required: true, min: 100 },
    currency: { type: String, required: true, enum: ['INR'], default: 'INR' },
    method: { type: String, required: true, enum: ['upi'], default: 'upi' },
    status: {
      type: String,
      enum: ['pending_payment', 'pending_verification', 'verified', 'rejected', 'created', 'failed', 'cancelled', 'refunded'],
      default: 'pending_payment',
      index: true,
    },
    utrSubmittedAt: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    rejectionReason: { type: String, default: '' },
  },
  { timestamps: true },
)

paymentSchema.index({ studentId: 1, courseId: 1 })

export default mongoose.model('Payment', paymentSchema)

import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    phone: { type: String, trim: true, default: '' },
    role: { type: String, enum: ['Admin', 'Teacher', 'Student'], default: 'Student', index: true },
    teachingPhoto: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0 },
    passwordSalt: { type: String, required: true, select: false },
    passwordHash: { type: String, required: true, select: false },
    profile: {
      address: { type: String, default: '' },
      dateOfBirth: { type: String, default: '' },
      photo: { type: String, default: '' },
    },
  },
  { timestamps: true },
)

export default mongoose.model('User', userSchema)

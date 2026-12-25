import mongoose from 'mongoose'

const courseSchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    liveUrl: { type: String, select: false, trim: true, default: '', validate: value => {
      if (!value) return true
      try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password }
      catch { return false }
    } },
    title: { type: String, required: true, trim: true },
    instructor: { type: String, default: 'EduManage Instructor', trim: true },
    instructorAvatar: { type: String, default: '' },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    priceInPaise: { type: Number, required: true, min: 100 },
    category: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    duration: { type: String, default: '' },
    lessons: { type: Number, default: 0, min: 0 },
    instructorTitle: { type: String, default: '' },
    instructorBio: { type: String, default: '' },
    learn: { type: [String], default: [] },
    syllabus: {
      type: [{ title: String, lessons: { type: Number, min: 0 }, duration: String }],
      default: [],
    },
    reviews: {
      type: [{ name: String, rating: { type: Number, min: 0, max: 5 }, text: String }],
      default: [],
    },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
)

export default mongoose.model('Course', courseSchema)

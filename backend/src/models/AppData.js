import mongoose from 'mongoose'

const appDataSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    key: { type: String, required: true, trim: true, maxlength: 120 },
    value: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true },
)

appDataSchema.index({ ownerId: 1, key: 1 }, { unique: true })

export default mongoose.model('AppData', appDataSchema)

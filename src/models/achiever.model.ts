import mongoose from 'mongoose'

export interface IAchiever extends mongoose.Document {
  userId:     mongoose.Types.ObjectId
  projectId:  mongoose.Types.ObjectId | null
  title:      string
  badge:      'gold' | 'silver' | 'bronze' | 'special'
  reason:     string
  awardedAt:  Date
  createdAt:  Date
}

const achieverSchema = new mongoose.Schema<IAchiever>(
  {
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
    title:     { type: String, required: true, trim: true },
    badge:     { type: String, enum: ['gold', 'silver', 'bronze', 'special'], required: true },
    reason:    { type: String, required: true, trim: true },
    awardedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

achieverSchema.index({ userId: 1 })
achieverSchema.index({ badge: 1, awardedAt: -1 })

export const Achiever = mongoose.model<IAchiever>('Achiever', achieverSchema)

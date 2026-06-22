import mongoose from 'mongoose'

export interface IMilestone extends mongoose.Document {
  projectId:    mongoose.Types.ObjectId
  title:        string
  description:  string
  targetValue:  number
  currentValue: number
  unit:         string
  dueDate:      Date
  status:       'pending' | 'in_progress' | 'completed'
  completedAt:  Date | null
  createdAt:    Date
  updatedAt:    Date
}

const milestoneSchema = new mongoose.Schema<IMilestone>(
  {
    projectId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    title:        { type: String, required: true, trim: true },
    description:  { type: String, default: '' },
    targetValue:  { type: Number, required: true, min: 1 },
    currentValue: { type: Number, default: 0, min: 0 },
    unit:         { type: String, default: '₹' }, // ₹, meals, volunteers, etc.
    dueDate:      { type: Date, required: true },
    status:       { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
    completedAt:  { type: Date, default: null },
  },
  { timestamps: true }
)

// Auto-calculate status before save
milestoneSchema.pre('save', function (next) {
  if (this.currentValue >= this.targetValue) {
    this.status = 'completed'
    if (!this.completedAt) this.completedAt = new Date()
  } else if (this.currentValue > 0) {
    this.status = 'in_progress'
  } else {
    this.status = 'pending'
  }
  next()
})

milestoneSchema.index({ projectId: 1 })

export const Milestone = mongoose.model<IMilestone>('Milestone', milestoneSchema)

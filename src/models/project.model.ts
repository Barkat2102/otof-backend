import mongoose from 'mongoose'

export interface IProject extends mongoose.Document {
  title:         string
  description:   string
  category:      string
  targetAmount:  number
  raisedAmount:  number
  startDate:     Date
  endDate:       Date
  status:        'upcoming' | 'active' | 'completed'
  assignedUsers: mongoose.Types.ObjectId[]
  createdAt:     Date
  updatedAt:     Date
}

const projectSchema = new mongoose.Schema<IProject>(
  {
    title:        { type: String, required: true, trim: true },
    description:  { type: String, required: true, trim: true },
    category:     { type: String, required: true, enum: ['Education', 'Health', 'Environment', 'Social', 'Food', 'Other'] },
    targetAmount: { type: Number, required: true, min: 1 },
    raisedAmount: { type: Number, default: 0, min: 0 },
    startDate:    { type: Date, required: true },
    endDate:      { type: Date, required: true },
    status:       { type: String, enum: ['upcoming', 'active', 'completed'], default: 'upcoming' },
    assignedUsers:[ { type: mongoose.Schema.Types.ObjectId, ref: 'User' } ],
  },
  { timestamps: true }
)

// Index for fast queries
projectSchema.index({ status: 1, createdAt: -1 })
projectSchema.index({ assignedUsers: 1 })

export const Project = mongoose.model<IProject>('Project', projectSchema)

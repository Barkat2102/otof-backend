import mongoose from 'mongoose'

const orgSettingsSchema = new mongoose.Schema(
  {
    organizationName: { type: String, default: 'One Team One Foundation' },
    logo:             { type: String, default: '' }, // base64 or URL
    contactEmail:     { type: String, default: '' },
    contactPhone:     { type: String, default: '' },
    address:          { type: String, default: '' },
    websiteUrl:       { type: String, default: '' },
    facebook:         { type: String, default: '' },
    instagram:        { type: String, default: '' },
    twitter:          { type: String, default: '' },
    linkedin:         { type: String, default: '' },
    youtube:          { type: String, default: '' },
    mission:          { type: String, default: '' },
    upiId:            { type: String, default: '' },
    qrCode:           { type: String, default: '' }, // base64 or URL
    bankAccountName:  { type: String, default: '' },
    bankAccountNumber:{ type: String, default: '' },
    bankIfsc:         { type: String, default: '' },
    bankName:         { type: String, default: '' },
    bankBranch:       { type: String, default: '' },
  },
  { timestamps: true }
)

export const OrgSettings = mongoose.model('OrgSettings', orgSettingsSchema)

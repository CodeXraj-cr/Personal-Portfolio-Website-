import mongoose, { Schema } from 'mongoose';

const MetricSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    context: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProfileSchema = new Schema(
  {
    singletonKey: { type: String, required: true, unique: true, default: 'primary' },
    fullName: { type: String, required: true, trim: true },
    headline: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    availability: { type: String, required: true, trim: true },
    bio: { type: String, required: true, trim: true },
    extendedBio: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    githubUrl: { type: String, required: true, trim: true },
    linkedinUrl: { type: String, required: true, trim: true },
    websiteUrl: { type: String, required: true, trim: true },
    heroImageUrl: { type: String, required: true, trim: true },
    metrics: { type: [MetricSchema], default: [] },
  },
  { timestamps: true }
);

export const ProfileModel = mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);

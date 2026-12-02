import mongoose, { Schema } from 'mongoose';

const ExperienceSchema = new Schema(
  {
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    period: { type: String, required: true, trim: true },
    highlights: { type: [String], default: [] },
    displayOrder: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const ExperienceModel = mongoose.models.Experience || mongoose.model('Experience', ExperienceSchema);

import mongoose, { Schema } from 'mongoose';

const SkillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    group: {
      type: String,
      required: true,
      enum: ['Backend & APIs', 'Frontend & UI', 'Databases & Storage', 'Cloud & DevOps'],
    },
    proficiency: {
      type: String,
      required: true,
      enum: ['Core', 'Production', 'Working'],
    },
    yearsExperience: { type: Number, required: true, min: 1, max: 30 },
    summary: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const SkillModel = mongoose.models.Skill || mongoose.model('Skill', SkillSchema);

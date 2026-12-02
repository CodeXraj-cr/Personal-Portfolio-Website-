import mongoose, { Schema } from 'mongoose';

const ProjectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Distributed Systems', 'Full-Stack Web', 'Developer Tooling', 'Cloud Infrastructure'],
    },
    year: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    problemStatement: { type: String, required: true, trim: true },
    architectureNotes: { type: String, required: true, trim: true },
    impactMetric: { type: String, required: true, trim: true },
    technologies: { type: [String], default: [] },
    imageUrl: { type: String, default: '' },
    liveUrl: { type: String, default: '' },
    repoUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 10 },
  },
  { timestamps: true }
);

export const ProjectModel = mongoose.models.Project || mongoose.model('Project', ProjectSchema);

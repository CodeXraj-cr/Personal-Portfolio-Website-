import mongoose from 'mongoose';
import { env } from './env.ts';
import { ProfileModel } from '../models/Profile.ts';
import { ProjectModel } from '../models/Project.ts';
import { SkillModel } from '../models/Skill.ts';
import { ExperienceModel } from '../models/Experience.ts';
import {
  SEED_EXPERIENCE,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILLS,
} from '../data/seed.ts';

let mongoConnected = false;

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

async function ensureSeeded(): Promise<void> {
  const existingProfile = await ProfileModel.findOne({ singletonKey: 'primary' }).lean();
  if (!existingProfile) {
    await ProfileModel.create({ singletonKey: 'primary', ...SEED_PROFILE });
  }

  const projectCount = await ProjectModel.countDocuments();
  if (projectCount === 0) {
    await ProjectModel.insertMany(SEED_PROJECTS);
  }

  const skillCount = await SkillModel.countDocuments();
  if (skillCount === 0) {
    await SkillModel.insertMany(SEED_SKILLS);
  }

  const experienceCount = await ExperienceModel.countDocuments();
  if (experienceCount === 0) {
    await ExperienceModel.insertMany(SEED_EXPERIENCE);
  }
}

export async function connectDatabase(): Promise<void> {
  if (!env.mongodbUri) {
    mongoConnected = false;
    console.info('[database] MONGODB_URI not configured; running with seeded in-memory repository.');
    return;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    await ensureSeeded();
    console.info('[database] Connected to MongoDB and verified initial portfolio collections.');
  } catch (error) {
    mongoConnected = false;
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.warn(`[database] Could not reach MongoDB (${message}); falling back to in-memory repository.`);
  }
}

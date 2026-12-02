import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { isMongoConnected } from '../config/database.ts';
import { ProfileModel } from '../models/Profile.ts';
import { ProjectModel } from '../models/Project.ts';
import { SkillModel } from '../models/Skill.ts';
import { ExperienceModel } from '../models/Experience.ts';
import { ContactMessageModel } from '../models/ContactMessage.ts';
import { AdminCredentialModel } from '../models/AdminCredential.ts';
import {
  SEED_EXPERIENCE,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILLS,
} from '../data/seed.ts';
import type {
  ContactDeliveryStatus,
  ContactMessageItem,
  ContactReadStatus,
  ExperienceItem,
  ProfileData,
  ProjectItem,
  SkillItem,
} from '../models/types.ts';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 64);
}

// In-memory store used seamlessly when MONGODB_URI is not configured
const memoryState: {
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  messages: ContactMessageItem[];
  adminCredential: { salt: string; hash: string } | null;
} = {
  profile: {
    id: 'profile-primary',
    ...SEED_PROFILE,
    updatedAt: new Date().toISOString(),
  },
  projects: SEED_PROJECTS.map((item, idx) => ({
    ...item,
    id: `proj-${idx + 1}`,
    createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
  })),
  skills: SEED_SKILLS.map((item, idx) => ({
    ...item,
    id: `skill-${idx + 1}`,
  })),
  experience: SEED_EXPERIENCE.map((item, idx) => ({
    id: `exp-${idx + 1}`,
    role: item.role,
    company: item.company,
    location: item.location,
    period: item.period,
    highlights: item.highlights,
  })),
  messages: [],
  adminCredential: null,
};

function mapProfileDoc(doc: Record<string, unknown>): ProfileData {
  return {
    id: String(doc._id),
    fullName: String(doc.fullName),
    headline: String(doc.headline),
    roleTitle: String(doc.roleTitle),
    location: String(doc.location),
    availability: String(doc.availability),
    bio: String(doc.bio),
    extendedBio: String(doc.extendedBio),
    email: String(doc.email),
    githubUrl: String(doc.githubUrl),
    linkedinUrl: String(doc.linkedinUrl),
    websiteUrl: String(doc.websiteUrl),
    heroImageUrl: String(doc.heroImageUrl),
    metrics: Array.isArray(doc.metrics) ? (doc.metrics as ProfileData['metrics']) : [],
    updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

function mapProjectDoc(doc: Record<string, unknown>): ProjectItem {
  return {
    id: String(doc._id),
    slug: String(doc.slug),
    title: String(doc.title),
    category: doc.category as ProjectItem['category'],
    year: String(doc.year),
    summary: String(doc.summary),
    problemStatement: String(doc.problemStatement),
    architectureNotes: String(doc.architectureNotes),
    impactMetric: String(doc.impactMetric),
    technologies: Array.isArray(doc.technologies) ? (doc.technologies as string[]) : [],
    imageUrl: doc.imageUrl ? String(doc.imageUrl) : '',
    liveUrl: doc.liveUrl ? String(doc.liveUrl) : '',
    repoUrl: doc.repoUrl ? String(doc.repoUrl) : '',
    featured: Boolean(doc.featured),
    displayOrder: Number(doc.displayOrder ?? 10),
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
  };
}

function mapSkillDoc(doc: Record<string, unknown>): SkillItem {
  return {
    id: String(doc._id),
    name: String(doc.name),
    group: doc.group as SkillItem['group'],
    proficiency: doc.proficiency as SkillItem['proficiency'],
    yearsExperience: Number(doc.yearsExperience),
    summary: String(doc.summary),
  };
}

function mapExperienceDoc(doc: Record<string, unknown>): ExperienceItem {
  return {
    id: String(doc._id),
    role: String(doc.role),
    company: String(doc.company),
    location: String(doc.location),
    period: String(doc.period),
    highlights: Array.isArray(doc.highlights) ? (doc.highlights as string[]) : [],
  };
}

function mapMessageDoc(doc: Record<string, unknown>): ContactMessageItem {
  return {
    id: String(doc._id),
    name: String(doc.name),
    email: String(doc.email),
    company: doc.company ? String(doc.company) : '',
    inquiryType: doc.inquiryType as ContactMessageItem['inquiryType'],
    subject: String(doc.subject),
    message: String(doc.message),
    emailDeliveryStatus: doc.emailDeliveryStatus as ContactDeliveryStatus,
    emailMessageId: doc.emailMessageId ? String(doc.emailMessageId) : '',
    status: doc.status as ContactReadStatus,
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
  };
}

export const portfolioRepository = {
  async getProfile(): Promise<ProfileData> {
    if (isMongoConnected()) {
      const doc = await ProfileModel.findOne({ singletonKey: 'primary' }).lean();
      if (doc) return mapProfileDoc(doc as Record<string, unknown>);
    }
    return memoryState.profile;
  },

  async updateProfile(
    payload: Omit<ProfileData, 'id' | 'heroImageUrl' | 'metrics' | 'updatedAt'>
  ): Promise<ProfileData> {
    if (isMongoConnected()) {
      const updated = await ProfileModel.findOneAndUpdate(
        { singletonKey: 'primary' },
        {
          $set: {
            fullName: payload.fullName,
            headline: payload.headline,
            roleTitle: payload.roleTitle,
            location: payload.location,
            availability: payload.availability,
            bio: payload.bio,
            extendedBio: payload.extendedBio,
            email: payload.email,
            githubUrl: payload.githubUrl,
            linkedinUrl: payload.linkedinUrl,
            websiteUrl: payload.websiteUrl,
          },
        },
        { new: true }
      ).lean();
      if (updated) return mapProfileDoc(updated as Record<string, unknown>);
    }

    memoryState.profile = {
      ...memoryState.profile,
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    return memoryState.profile;
  },

  async getProjects(category?: string): Promise<ProjectItem[]> {
    const allowedCategories = new Set([
      'Distributed Systems',
      'Full-Stack Web',
      'Developer Tooling',
      'Cloud Infrastructure',
    ]);
    const validCategory = category && allowedCategories.has(category) ? category : undefined;

    if (isMongoConnected()) {
      const filter = validCategory ? { category: validCategory } : {};
      const docs = await ProjectModel.find(filter)
        .sort({ displayOrder: 1, createdAt: -1 })
        .lean();
      return docs.map((d) => mapProjectDoc(d as Record<string, unknown>));
    }

    const list = [...memoryState.projects].sort((a, b) => a.displayOrder - b.displayOrder);
    return validCategory ? list.filter((p) => p.category === validCategory) : list;
  },

  async createProject(
    input: Omit<ProjectItem, 'id' | 'slug' | 'displayOrder' | 'createdAt'>
  ): Promise<ProjectItem> {
    const slug = `${slugify(input.title)}-${crypto.randomBytes(3).toString('hex')}`;
    if (isMongoConnected()) {
      const count = await ProjectModel.countDocuments();
      const created = await ProjectModel.create({
        slug,
        title: input.title,
        category: input.category,
        year: input.year,
        summary: input.summary,
        problemStatement: input.problemStatement,
        architectureNotes: input.architectureNotes,
        impactMetric: input.impactMetric,
        technologies: input.technologies,
        imageUrl: input.imageUrl || '',
        liveUrl: input.liveUrl || '',
        repoUrl: input.repoUrl || '',
        featured: Boolean(input.featured),
        displayOrder: count + 1,
      });
      return mapProjectDoc(created.toObject() as Record<string, unknown>);
    }

    const created: ProjectItem = {
      ...input,
      id: `proj-${crypto.randomUUID()}`,
      slug,
      displayOrder: memoryState.projects.length + 1,
      createdAt: new Date().toISOString(),
    };
    memoryState.projects.unshift(created);
    return created;
  },

  async updateProject(
    id: string,
    updates: Partial<Omit<ProjectItem, 'id' | 'slug' | 'createdAt'>>
  ): Promise<ProjectItem | null> {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const safeUpdates: Record<string, unknown> = {};
      if (updates.title !== undefined) safeUpdates.title = updates.title;
      if (updates.category !== undefined) safeUpdates.category = updates.category;
      if (updates.year !== undefined) safeUpdates.year = updates.year;
      if (updates.summary !== undefined) safeUpdates.summary = updates.summary;
      if (updates.problemStatement !== undefined) safeUpdates.problemStatement = updates.problemStatement;
      if (updates.architectureNotes !== undefined) safeUpdates.architectureNotes = updates.architectureNotes;
      if (updates.impactMetric !== undefined) safeUpdates.impactMetric = updates.impactMetric;
      if (updates.technologies !== undefined) safeUpdates.technologies = updates.technologies;
      if (updates.imageUrl !== undefined) safeUpdates.imageUrl = updates.imageUrl;
      if (updates.liveUrl !== undefined) safeUpdates.liveUrl = updates.liveUrl;
      if (updates.repoUrl !== undefined) safeUpdates.repoUrl = updates.repoUrl;
      if (updates.featured !== undefined) safeUpdates.featured = updates.featured;

      const updated = await ProjectModel.findByIdAndUpdate(id, { $set: safeUpdates }, { new: true }).lean();
      return updated ? mapProjectDoc(updated as Record<string, unknown>) : null;
    }

    const idx = memoryState.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    memoryState.projects[idx] = { ...memoryState.projects[idx], ...updates };
    return memoryState.projects[idx];
  },

  async deleteProject(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await ProjectModel.findByIdAndDelete(id);
      return Boolean(res);
    }

    const before = memoryState.projects.length;
    memoryState.projects = memoryState.projects.filter((p) => p.id !== id);
    return memoryState.projects.length < before;
  },

  async getSkills(): Promise<SkillItem[]> {
    if (isMongoConnected()) {
      const docs = await SkillModel.find().sort({ group: 1, yearsExperience: -1 }).lean();
      return docs.map((d) => mapSkillDoc(d as Record<string, unknown>));
    }
    return memoryState.skills;
  },

  async createSkill(input: Omit<SkillItem, 'id'>): Promise<SkillItem> {
    if (isMongoConnected()) {
      const created = await SkillModel.create({
        name: input.name,
        group: input.group,
        proficiency: input.proficiency,
        yearsExperience: input.yearsExperience,
        summary: input.summary,
      });
      return mapSkillDoc(created.toObject() as Record<string, unknown>);
    }

    const created: SkillItem = {
      ...input,
      id: `skill-${crypto.randomUUID()}`,
    };
    memoryState.skills.push(created);
    return created;
  },

  async deleteSkill(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await SkillModel.findByIdAndDelete(id);
      return Boolean(res);
    }

    const before = memoryState.skills.length;
    memoryState.skills = memoryState.skills.filter((s) => s.id !== id);
    return memoryState.skills.length < before;
  },

  async getExperience(): Promise<ExperienceItem[]> {
    if (isMongoConnected()) {
      const docs = await ExperienceModel.find().sort({ displayOrder: 1 }).lean();
      return docs.map((d) => mapExperienceDoc(d as Record<string, unknown>));
    }
    return memoryState.experience;
  },

  async createContactMessage(
    input: Omit<ContactMessageItem, 'id' | 'createdAt' | 'status'>
  ): Promise<ContactMessageItem> {
    if (isMongoConnected()) {
      const created = await ContactMessageModel.create({
        name: input.name,
        email: input.email,
        company: input.company,
        inquiryType: input.inquiryType,
        subject: input.subject,
        message: input.message,
        emailDeliveryStatus: input.emailDeliveryStatus,
        emailMessageId: input.emailMessageId,
        status: 'unread',
      });
      return mapMessageDoc(created.toObject() as Record<string, unknown>);
    }

    const created: ContactMessageItem = {
      ...input,
      id: `msg-${crypto.randomUUID()}`,
      status: 'unread',
      createdAt: new Date().toISOString(),
    };
    memoryState.messages.unshift(created);
    return created;
  },

  async listContactMessages(): Promise<ContactMessageItem[]> {
    if (isMongoConnected()) {
      const docs = await ContactMessageModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => mapMessageDoc(d as Record<string, unknown>));
    }
    return memoryState.messages;
  },

  async updateContactMessageStatus(
    id: string,
    status: ContactReadStatus
  ): Promise<ContactMessageItem | null> {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const updated = await ContactMessageModel.findByIdAndUpdate(
        id,
        { $set: { status } },
        { new: true }
      ).lean();
      return updated ? mapMessageDoc(updated as Record<string, unknown>) : null;
    }

    const found = memoryState.messages.find((m) => m.id === id);
    if (!found) return null;
    found.status = status;
    return found;
  },

  async deleteContactMessage(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await ContactMessageModel.findByIdAndDelete(id);
      return Boolean(res);
    }

    const before = memoryState.messages.length;
    memoryState.messages = memoryState.messages.filter((m) => m.id !== id);
    return memoryState.messages.length < before;
  },

  async getAdminCredential(): Promise<{ salt: string; hash: string } | null> {
    if (isMongoConnected()) {
      const doc = await AdminCredentialModel.findOne({ singletonKey: 'admin' }).lean();
      if (doc && typeof doc.salt === 'string' && typeof doc.hash === 'string') {
        return { salt: doc.salt, hash: doc.hash };
      }
      return null;
    }
    return memoryState.adminCredential;
  },

  async saveAdminCredentialOnce(salt: string, hash: string): Promise<boolean> {
    if (isMongoConnected()) {
      const existing = await AdminCredentialModel.findOne({ singletonKey: 'admin' }).lean();
      if (existing) return false;
      await AdminCredentialModel.create({ singletonKey: 'admin', salt, hash });
      return true;
    }

    if (memoryState.adminCredential !== null) return false;
    memoryState.adminCredential = { salt, hash };
    return true;
  },
};

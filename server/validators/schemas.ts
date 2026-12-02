import { z } from 'zod';

const safeHttpUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (val) => {
      if (val === '') return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL must use http:// or https://' }
  );

const safeImagePathOrUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (val) => {
      if (val === '') return true;
      if (val.startsWith('/src/assets/')) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Image must be an https:// URL or /src/assets/ path' }
  );

export const contactSubmissionSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be under 100 characters'),
  email: z
    .string({ error: 'Email address is required' })
    .trim()
    .email('Please provide a valid email address')
    .max(160, 'Email must be under 160 characters'),
  company: z.string().trim().max(120, 'Company name is too long').optional().default(''),
  inquiryType: z.enum(['Engineering Role', 'Architecture Advisory', 'Full-Stack Build', 'General']),
  subject: z
    .string({ error: 'Subject is required' })
    .trim()
    .min(3, 'Subject must be at least 3 characters')
    .max(160, 'Subject must be under 160 characters'),
  message: z
    .string({ error: 'Message is required' })
    .trim()
    .min(15, 'Please include at least 15 characters describing your inquiry')
    .max(3000, 'Message cannot exceed 3,000 characters'),
});

export const contactStatusSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  headline: z.string().trim().min(10).max(180),
  roleTitle: z.string().trim().min(3).max(100),
  location: z.string().trim().min(2).max(100),
  availability: z.string().trim().min(3).max(140),
  bio: z.string().trim().min(20).max(500),
  extendedBio: z.string().trim().min(20).max(1200),
  email: z.string().trim().email().max(160),
  githubUrl: safeHttpUrl,
  linkedinUrl: safeHttpUrl,
  websiteUrl: safeHttpUrl,
});

export const projectCreateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  category: z.enum([
    'Distributed Systems',
    'Full-Stack Web',
    'Developer Tooling',
    'Cloud Infrastructure',
  ]),
  year: z.string().trim().regex(/^\d{4}$/, 'Year must be a 4-digit year'),
  summary: z.string().trim().min(15).max(400),
  problemStatement: z.string().trim().min(10).max(600),
  architectureNotes: z.string().trim().min(10).max(600),
  impactMetric: z.string().trim().min(5).max(180),
  technologies: z.array(z.string().trim().min(1).max(40)).min(1).max(10),
  imageUrl: safeImagePathOrUrl.optional().default(''),
  liveUrl: safeHttpUrl.optional().default(''),
  repoUrl: safeHttpUrl.optional().default(''),
  featured: z.boolean().optional().default(false),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const skillCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  group: z.enum(['Backend & APIs', 'Frontend & UI', 'Databases & Storage', 'Cloud & DevOps']),
  proficiency: z.enum(['Core', 'Production', 'Working']),
  yearsExperience: z.number().int().min(1).max(30),
  summary: z.string().trim().min(10).max(240),
});

export const adminPasscodeSchema = z.object({
  passcode: z
    .string({ error: 'Passcode is required' })
    .min(8, 'Passcode must be at least 8 characters')
    .max(128, 'Passcode is too long'),
});

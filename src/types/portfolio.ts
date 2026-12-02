export interface ProfileMetric {
  label: string;
  value: string;
  context: string;
}

export interface ProfileData {
  id: string;
  fullName: string;
  headline: string;
  roleTitle: string;
  location: string;
  availability: string;
  bio: string;
  extendedBio: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  heroImageUrl: string;
  metrics: ProfileMetric[];
  updatedAt: string;
}

export type ProjectCategory =
  | 'All'
  | 'Distributed Systems'
  | 'Full-Stack Web'
  | 'Developer Tooling'
  | 'Cloud Infrastructure';

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  summary: string;
  problemStatement: string;
  architectureNotes: string;
  impactMetric: string;
  technologies: string[];
  imageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
  displayOrder: number;
  createdAt: string;
}

export type SkillGroup = 'Backend & APIs' | 'Frontend & UI' | 'Databases & Storage' | 'Cloud & DevOps';

export interface SkillItem {
  id: string;
  name: string;
  group: SkillGroup;
  proficiency: 'Core' | 'Production' | 'Working';
  yearsExperience: number;
  summary: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface PortfolioBundle {
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  experience: ExperienceItem[];
}

export interface ContactFormInput {
  name: string;
  email: string;
  company: string;
  inquiryType: 'Engineering Role' | 'Architecture Advisory' | 'Full-Stack Build' | 'General';
  subject: string;
  message: string;
}

export interface ContactSubmissionResult {
  message: string;
  submission: {
    id: string;
    createdAt: string;
    emailDeliveryStatus: 'sent_smtp' | 'simulated_preview' | 'failed';
  };
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  inquiryType: 'Engineering Role' | 'Architecture Advisory' | 'Full-Stack Build' | 'General';
  subject: string;
  message: string;
  emailDeliveryStatus: 'sent_smtp' | 'simulated_preview' | 'failed';
  emailMessageId: string;
  status: 'unread' | 'read' | 'archived';
  createdAt: string;
}

export interface AdminSetupStatus {
  configured: boolean;
  source: 'env' | 'claimed' | 'unclaimed';
}

import type {
  AdminSetupStatus,
  ContactFormInput,
  ContactMessageRecord,
  ContactSubmissionResult,
  PortfolioBundle,
  ProfileData,
  ProjectItem,
  SkillItem,
} from '../types/portfolio';

export interface ApiValidationIssue {
  field: string;
  message: string;
}

export class ApiRequestError extends Error {
  status: number;
  details?: ApiValidationIssue[];

  constructor(message: string, status: number, details?: ApiValidationIssue[]) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    throw new ApiRequestError(
      typeof data.error === 'string' ? data.error : 'Request failed.',
      response.status,
      Array.isArray(data.details) ? (data.details as ApiValidationIssue[]) : undefined
    );
  }

  return data as T;
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const portfolioApi = {
  getPortfolio(): Promise<PortfolioBundle> {
    return requestJson<PortfolioBundle>('/api/portfolio');
  },

  async getProjects(category?: string): Promise<ProjectItem[]> {
    const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    const data = await requestJson<{ projects: ProjectItem[] }>(`/api/projects${query}`);
    return data.projects;
  },

  submitContact(input: ContactFormInput): Promise<ContactSubmissionResult> {
    return requestJson<ContactSubmissionResult>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
};

export const adminApi = {
  getStatus(): Promise<AdminSetupStatus> {
    return requestJson<AdminSetupStatus>('/api/admin/status');
  },

  bootstrap(passcode: string): Promise<{ token: string; expiresAt: number }> {
    return requestJson<{ token: string; expiresAt: number }>('/api/admin/bootstrap', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  login(passcode: string): Promise<{ token: string; expiresAt: number }> {
    return requestJson<{ token: string; expiresAt: number }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  async listMessages(token: string): Promise<ContactMessageRecord[]> {
    const data = await requestJson<{ messages: ContactMessageRecord[] }>('/api/contact', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.messages;
  },

  async updateMessageStatus(
    token: string,
    id: string,
    status: 'unread' | 'read' | 'archived'
  ): Promise<ContactMessageRecord> {
    const data = await requestJson<{ message: ContactMessageRecord }>(
      `/api/contact/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      }
    );
    return data.message;
  },

  async deleteMessage(token: string, id: string): Promise<void> {
    await requestJson(`/api/contact/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async updateProfile(
    token: string,
    payload: Omit<ProfileData, 'id' | 'heroImageUrl' | 'metrics' | 'updatedAt'>
  ): Promise<ProfileData> {
    const data = await requestJson<{ profile: ProfileData }>('/api/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    return data.profile;
  },

  async createProject(
    token: string,
    payload: Omit<ProjectItem, 'id' | 'slug' | 'displayOrder' | 'createdAt'>
  ): Promise<ProjectItem> {
    const data = await requestJson<{ project: ProjectItem }>('/api/projects', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    return data.project;
  },

  async deleteProject(token: string, id: string): Promise<void> {
    await requestJson(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async createSkill(token: string, payload: Omit<SkillItem, 'id'>): Promise<SkillItem> {
    const data = await requestJson<{ skill: SkillItem }>('/api/skills', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    return data.skill;
  },

  async deleteSkill(token: string, id: string): Promise<void> {
    await requestJson(`/api/skills/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};

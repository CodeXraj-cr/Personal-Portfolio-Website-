import { useEffect, useState, type FormEvent } from 'react';
import { Check, Lock, Trash2, X } from 'lucide-react';
import type {
  AdminSetupStatus,
  ContactMessageRecord,
  ProfileData,
  ProjectItem,
  SkillGroup,
  SkillItem,
} from '../types/portfolio';
import { adminApi, ApiRequestError } from '../services/api';

interface AdminModalProps {
  open: boolean;
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  onClose: () => void;
  onPortfolioUpdated: () => Promise<void>;
}

type AdminTab = 'inbox' | 'projects' | 'skills' | 'profile';

export function AdminModal({
  open,
  profile,
  projects,
  skills,
  onClose,
  onPortfolioUpdated,
}: AdminModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [setupStatus, setSetupStatus] = useState<AdminSetupStatus | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('inbox');
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // New project form state
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjCategory, setNewProjCategory] =
    useState<ProjectItem['category']>('Full-Stack Web');
  const [newProjYear, setNewProjYear] = useState('2026');
  const [newProjSummary, setNewProjSummary] = useState('');
  const [newProjProblem, setNewProjProblem] = useState('');
  const [newProjArch, setNewProjArch] = useState('');
  const [newProjImpact, setNewProjImpact] = useState('');
  const [newProjTech, setNewProjTech] = useState('Node.js, Express, MongoDB');

  // New skill form state
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillGroup, setNewSkillGroup] = useState<SkillGroup>('Backend & APIs');
  const [newSkillProficiency, setNewSkillProficiency] =
    useState<SkillItem['proficiency']>('Core');
  const [newSkillYears, setNewSkillYears] = useState(4);
  const [newSkillSummary, setNewSkillSummary] = useState('');

  // Profile edit state
  const [editProfile, setEditProfile] = useState({
    fullName: profile.fullName,
    headline: profile.headline,
    roleTitle: profile.roleTitle,
    location: profile.location,
    availability: profile.availability,
    bio: profile.bio,
    extendedBio: profile.extendedBio,
    email: profile.email,
    githubUrl: profile.githubUrl,
    linkedinUrl: profile.linkedinUrl,
    websiteUrl: profile.websiteUrl,
  });

  useEffect(() => {
    setEditProfile({
      fullName: profile.fullName,
      headline: profile.headline,
      roleTitle: profile.roleTitle,
      location: profile.location,
      availability: profile.availability,
      bio: profile.bio,
      extendedBio: profile.extendedBio,
      email: profile.email,
      githubUrl: profile.githubUrl,
      linkedinUrl: profile.linkedinUrl,
      websiteUrl: profile.websiteUrl,
    });
  }, [profile]);

  useEffect(() => {
    if (!open) return;
    setActionError(null);
    setActionNotice(null);
    adminApi
      .getStatus()
      .then(setSetupStatus)
      .catch(() => setAuthError('Could not load admin configuration status.'));
  }, [open]);

  useEffect(() => {
    if (!open || !token) return;
    adminApi
      .listMessages(token)
      .then(setMessages)
      .catch(() => setActionError('Could not fetch inbox messages.'));
  }, [open, token]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res =
        setupStatus?.configured === false
          ? await adminApi.bootstrap(passcode)
          : await adminApi.login(passcode);
      setToken(res.token);
      setPasscode('');
      const refreshedStatus = await adminApi.getStatus();
      setSetupStatus(refreshedStatus);
    } catch (err) {
      setAuthError(err instanceof ApiRequestError ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateMessageStatus = async (
    id: string,
    status: ContactMessageRecord['status']
  ) => {
    if (!token) return;
    try {
      const updated = await adminApi.updateMessageStatus(token, id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update message.');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!token) return;
    try {
      await adminApi.deleteMessage(token, id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete message.');
    }
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionError(null);
    setActionNotice(null);
    try {
      await adminApi.createProject(token, {
        title: newProjTitle,
        category: newProjCategory,
        year: newProjYear,
        summary: newProjSummary,
        problemStatement: newProjProblem,
        architectureNotes: newProjArch,
        impactMetric: newProjImpact,
        technologies: newProjTech
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        imageUrl: '',
        liveUrl: '',
        repoUrl: '',
        featured: false,
      });
      setNewProjTitle('');
      setNewProjSummary('');
      setNewProjProblem('');
      setNewProjArch('');
      setNewProjImpact('');
      await onPortfolioUpdated();
      setActionNotice('Project added to portfolio.');
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : 'Could not add project.');
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!token) return;
    try {
      await adminApi.deleteProject(token, id);
      await onPortfolioUpdated();
      setActionNotice('Project removed.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete project.');
    }
  };

  const handleCreateSkill = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionError(null);
    setActionNotice(null);
    try {
      await adminApi.createSkill(token, {
        name: newSkillName,
        group: newSkillGroup,
        proficiency: newSkillProficiency,
        yearsExperience: Number(newSkillYears),
        summary: newSkillSummary,
      });
      setNewSkillName('');
      setNewSkillSummary('');
      await onPortfolioUpdated();
      setActionNotice('Skill added to capabilities.');
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : 'Could not add skill.');
    }
  };

  const handleDeleteSkill = async (id: string) => {
    if (!token) return;
    try {
      await adminApi.deleteSkill(token, id);
      await onPortfolioUpdated();
      setActionNotice('Skill removed.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete skill.');
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionError(null);
    setActionNotice(null);
    try {
      await adminApi.updateProfile(token, editProfile);
      await onPortfolioUpdated();
      setActionNotice('Profile saved.');
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : 'Could not update profile.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <h2 id="admin-modal-title" className="font-display text-xl font-bold text-[#111113]">
              Portfolio Management &amp; Contact Inbox
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] hover:border-[#111113] hover:text-[#111113] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!token ? (
          <div className="mx-auto max-w-md py-8">
            <h3 className="font-display text-lg font-bold text-[#111113]">
              {setupStatus?.configured === false
                ? 'First-Run Admin Passcode Setup'
                : 'Sign In to Manage Portfolio'}
            </h3>
            <p className="mt-2 text-sm text-[#52525B]">
              {setupStatus?.configured === false
                ? 'No admin passcode is configured yet. Choose an 8+ character passcode to claim owner access for this instance.'
                : 'Enter your portfolio admin passcode to inspect contact submissions and update dynamic projects, skills, or profile details.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
              {authError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
                  {authError}
                </div>
              )}
              <div>
                <label htmlFor="admin-passcode" className="block text-xs font-semibold text-[#111113]">
                  Passcode (minimum 8 characters)
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  minLength={8}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-11 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
              >
                {authLoading
                  ? 'Verifying...'
                  : setupStatus?.configured === false
                    ? 'Claim Admin Access'
                    : 'Sign In'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-6">
            {/* Tabs + Sign Out */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
              <div className="flex flex-wrap gap-1 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-1">
                {(['inbox', 'projects', 'skills', 'profile'] as AdminTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab);
                      setActionError(null);
                      setActionNotice(null);
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      activeTab === tab
                        ? 'bg-white text-[#111113] shadow-xs'
                        : 'text-[#52525B] hover:text-[#111113]'
                    }`}
                  >
                    {tab === 'inbox' ? `Inbox (${messages.length})` : tab}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setToken(null)}
                className="text-xs font-semibold text-[#52525B] hover:text-[#111113] cursor-pointer"
              >
                Lock Session
              </button>
            </div>

            {actionError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
                {actionError}
              </div>
            )}
            {actionNotice && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                <Check className="h-4 w-4 text-emerald-700" />
                <span>{actionNotice}</span>
              </div>
            )}

            {/* Tab: Inbox */}
            {activeTab === 'inbox' && (
              <div className="mt-6 space-y-4">
                {messages.length === 0 ? (
                  <p className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-6 text-center text-sm text-[#52525B]">
                    No contact inquiries received yet. Submit the contact form on the page to test
                    database persistence and email dispatch.
                  </p>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
                            <span className="font-semibold text-[#111113]">{msg.name}</span>
                            <span>({msg.email})</span>
                            {msg.company && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{msg.company}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>{msg.inquiryType}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono uppercase">{msg.status}</span>
                          </div>
                          <h4 className="mt-1 font-display text-base font-bold text-[#111113]">
                            {msg.subject}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          {msg.status === 'unread' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateMessageStatus(msg.id, 'read')}
                              className="rounded-lg border border-[#D4D4D8] bg-white px-2.5 py-1 text-xs font-medium text-[#111113] hover:border-[#111113] cursor-pointer"
                            >
                              Mark Read
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.id)}
                            aria-label="Delete message"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] hover:border-red-300 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-sm text-[#3F3F46]">{msg.message}</p>
                      <p className="mt-3 font-mono text-[11px] text-[#71717A] tabular-nums">
                        {new Date(msg.createdAt).toLocaleString()} · Email status:{' '}
                        {msg.emailDeliveryStatus}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab: Projects */}
            {activeTab === 'projects' && (
              <div className="mt-6 space-y-8">
                <form
                  onSubmit={handleCreateProject}
                  className="space-y-4 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#111113]">
                    Add New Project
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      placeholder="Project title"
                      value={newProjTitle}
                      onChange={(e) => setNewProjTitle(e.target.value)}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    />
                    <select
                      value={newProjCategory}
                      onChange={(e) =>
                        setNewProjCategory(e.target.value as ProjectItem['category'])
                      }
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    >
                      <option value="Full-Stack Web">Full-Stack Web</option>
                      <option value="Distributed Systems">Distributed Systems</option>
                      <option value="Developer Tooling">Developer Tooling</option>
                      <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                    </select>
                    <input
                      type="text"
                      required
                      pattern="\d{4}"
                      placeholder="2026"
                      value={newProjYear}
                      onChange={(e) => setNewProjYear(e.target.value)}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Concise summary (min 15 chars)"
                    value={newProjSummary}
                    onChange={(e) => setNewProjSummary(e.target.value)}
                    className="w-full rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Problem statement"
                      value={newProjProblem}
                      onChange={(e) => setNewProjProblem(e.target.value)}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Architecture notes"
                      value={newProjArch}
                      onChange={(e) => setNewProjArch(e.target.value)}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Measured impact metric"
                      value={newProjImpact}
                      onChange={(e) => setNewProjImpact(e.target.value)}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Technologies (comma separated)"
                      value={newProjTech}
                      onChange={(e) => setNewProjTech(e.target.value)}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    Publish Project
                  </button>
                </form>

                <div className="divide-y divide-[#E4E4E7] rounded-xl border border-[#E4E4E7]">
                  {projects.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-4 p-4">
                      <div>
                        <p className="font-display text-sm font-bold text-[#111113]">{p.title}</p>
                        <p className="text-xs text-[#52525B]">
                          {p.category} · {p.year}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.id)}
                        aria-label={`Delete ${p.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] hover:border-red-300 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Skills */}
            {activeTab === 'skills' && (
              <div className="mt-6 space-y-6">
                <form
                  onSubmit={handleCreateSkill}
                  className="space-y-4 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#111113]">
                    Add Technical Skill
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      placeholder="Skill name"
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    />
                    <select
                      value={newSkillGroup}
                      onChange={(e) => setNewSkillGroup(e.target.value as SkillGroup)}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    >
                      <option value="Backend & APIs">Backend & APIs</option>
                      <option value="Databases & Storage">Databases & Storage</option>
                      <option value="Frontend & UI">Frontend & UI</option>
                      <option value="Cloud & DevOps">Cloud & DevOps</option>
                    </select>
                    <select
                      value={newSkillProficiency}
                      onChange={(e) =>
                        setNewSkillProficiency(e.target.value as SkillItem['proficiency'])
                      }
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                    >
                      <option value="Core">Core</option>
                      <option value="Production">Production</option>
                      <option value="Working">Working</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={newSkillYears}
                      onChange={(e) => setNewSkillYears(Number(e.target.value))}
                      className="rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Concise capability summary (min 10 chars)"
                    value={newSkillSummary}
                    onChange={(e) => setNewSkillSummary(e.target.value)}
                    className="w-full rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    Add Skill
                  </button>
                </form>

                <div className="divide-y divide-[#E4E4E7] rounded-xl border border-[#E4E4E7]">
                  {skills.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-4 p-4">
                      <div>
                        <p className="text-sm font-semibold text-[#111113]">{s.name}</p>
                        <p className="text-xs text-[#52525B]">
                          {s.group} · {s.proficiency} · {s.yearsExperience} yrs
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(s.id)}
                        aria-label={`Delete ${s.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] hover:border-red-300 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Profile */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#111113]">Full Name</label>
                    <input
                      type="text"
                      required
                      value={editProfile.fullName}
                      onChange={(e) =>
                        setEditProfile((p) => ({ ...p, fullName: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#D4D4D8] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111113]">Role Title</label>
                    <input
                      type="text"
                      required
                      value={editProfile.roleTitle}
                      onChange={(e) =>
                        setEditProfile((p) => ({ ...p, roleTitle: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#D4D4D8] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111113]">Hero Headline</label>
                  <input
                    type="text"
                    required
                    value={editProfile.headline}
                    onChange={(e) => setEditProfile((p) => ({ ...p, headline: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#D4D4D8] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#111113]">Location</label>
                    <input
                      type="text"
                      required
                      value={editProfile.location}
                      onChange={(e) =>
                        setEditProfile((p) => ({ ...p, location: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#D4D4D8] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111113]">
                      Availability
                    </label>
                    <input
                      type="text"
                      required
                      value={editProfile.availability}
                      onChange={(e) =>
                        setEditProfile((p) => ({ ...p, availability: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#D4D4D8] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111113]">Lead Bio</label>
                  <textarea
                    rows={2}
                    required
                    value={editProfile.bio}
                    onChange={(e) => setEditProfile((p) => ({ ...p, bio: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#D4D4D8] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111113]">
                    Extended Bio
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editProfile.extendedBio}
                    onChange={(e) =>
                      setEditProfile((p) => ({ ...p, extendedBio: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#D4D4D8] px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

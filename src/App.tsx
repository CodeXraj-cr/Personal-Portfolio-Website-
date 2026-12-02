import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminModal } from './components/AdminModal';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { ContactSection } from './components/ContactSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { isSafeHttpUrl, portfolioApi } from './services/api';
import type { PortfolioBundle, ProjectCategory, ProjectItem } from './types/portfolio';

export default function App() {
  const [bundle, setBundle] = useState<PortfolioBundle | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const contactNameRef = useRef<HTMLInputElement | null>(null);

  const loadFullPortfolio = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await portfolioApi.getPortfolio();
      setBundle(data);
      if (activeCategory === 'All') {
        setProjects(data.projects);
      } else {
        const filtered = await portfolioApi.getProjects(activeCategory);
        setProjects(filtered);
      }
    } catch {
      setLoadError('Unable to load portfolio data from the backend API.');
    } finally {
      setLoadingInitial(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    loadFullPortfolio();
  }, [loadFullPortfolio]);

  const handleCategoryChange = async (category: ProjectCategory) => {
    setActiveCategory(category);
    setLoadingProjects(true);
    try {
      const filtered = await portfolioApi.getProjects(category);
      setProjects(filtered);
    } catch {
      // Keep current list on transient error
    } finally {
      setLoadingProjects(false);
    }
  };

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => contactNameRef.current?.focus(), 350);
    }
  };

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (loadingInitial) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-4">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#D4D4D8] border-t-[#2563EB]" />
          <p className="text-sm font-medium text-[#52525B]">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (loadError || !bundle) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-4">
        <div className="max-w-md rounded-2xl border border-[#E4E4E7] bg-white p-8 text-center">
          <h1 className="font-display text-xl font-bold text-[#111113]">
            Portfolio Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            {loadError || 'Unable to connect to the backend service.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoadingInitial(true);
              loadFullPortfolio();
            }}
            className="mt-6 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111113]">
      <Header brandName={bundle.profile.fullName} onContactClick={scrollToContact} />

      <main>
        <HeroSection
          profile={bundle.profile}
          onExploreProjects={scrollToProjects}
          onContactClick={scrollToContact}
        />

        <ProjectsSection
          projects={projects}
          activeCategory={activeCategory}
          loading={loadingProjects}
          onCategoryChange={handleCategoryChange}
          onSelectProject={setSelectedProject}
        />

        <CapabilitiesSection skills={bundle.skills} experience={bundle.experience} />

        <ContactSection profile={bundle.profile} nameInputRef={contactNameRef} />
      </main>

      <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="text-xs text-[#52525B]">
            &copy; {new Date().getFullYear()} {bundle.profile.fullName}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#52525B]">
            {isSafeHttpUrl(bundle.profile.githubUrl) && (
              <a
                href={bundle.profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#111113]"
              >
                GitHub
              </a>
            )}
            {isSafeHttpUrl(bundle.profile.linkedinUrl) && (
              <a
                href={bundle.profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#111113]"
              >
                LinkedIn
              </a>
            )}
            <a href={`mailto:${bundle.profile.email}`} className="hover:text-[#111113]">
              Email
            </a>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="font-semibold text-[#111113] underline underline-offset-4 hover:text-[#2563EB] cursor-pointer"
            >
              Manage Portfolio
            </button>
          </div>
        </div>
      </footer>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      <AdminModal
        open={adminOpen}
        profile={bundle.profile}
        projects={bundle.projects}
        skills={bundle.skills}
        onClose={() => setAdminOpen(false)}
        onPortfolioUpdated={loadFullPortfolio}
      />
    </div>
  );
}

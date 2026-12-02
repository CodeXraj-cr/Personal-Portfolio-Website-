import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  loading: boolean;
  onCategoryChange: (category: ProjectCategory) => void;
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Distributed Systems',
  'Full-Stack Web',
  'Developer Tooling',
  'Cloud Infrastructure',
];

function ProjectArchitectureGraphic({ title, category }: { title: string; category: string }) {
  return (
    <div className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden bg-[#F4F4F5] p-6">
      <svg
        viewBox="0 0 360 180"
        className="h-full w-full text-[#111113]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="arch-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E4E4E7" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="360" height="180" fill="url(#arch-grid)" />
        <rect x="28" y="34" width="84" height="44" rx="6" fill="#FFFFFF" stroke="#D4D4D8" />
        <rect x="138" y="34" width="84" height="44" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
        <rect x="248" y="34" width="84" height="44" rx="6" fill="#FFFFFF" stroke="#D4D4D8" />
        <rect x="138" y="108" width="84" height="44" rx="6" fill="#111113" />
        <line x1="112" y1="56" x2="138" y2="56" stroke="#71717A" strokeWidth="1.5" />
        <line x1="222" y1="56" x2="248" y2="56" stroke="#71717A" strokeWidth="1.5" />
        <line x1="180" y1="78" x2="180" y2="108" stroke="#2563EB" strokeWidth="1.5" />
        <text x="70" y="60" textAnchor="middle" fontSize="10" fill="#52525B" fontFamily="monospace">
          CLIENT
        </text>
        <text x="180" y="60" textAnchor="middle" fontSize="10" fill="#2563EB" fontFamily="monospace">
          EXPRESS API
        </text>
        <text x="290" y="60" textAnchor="middle" fontSize="10" fill="#52525B" fontFamily="monospace">
          SMTP
        </text>
        <text x="180" y="134" textAnchor="middle" fontSize="10" fill="#FAFAFA" fontFamily="monospace">
          MONGODB
        </text>
      </svg>
      <div className="mt-2 flex items-center justify-between text-xs text-[#52525B]">
        <span className="truncate font-medium">{category}</span>
        <span className="font-mono text-[11px] text-[#71717A]">{title.split(' ')[0]}</span>
      </div>
    </div>
  );
}

function ProjectCardMedia({ project }: { project: ProjectItem }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!project.imageUrl || imgFailed) {
    return <ProjectArchitectureGraphic title={project.title} category={project.category} />;
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4F4F5]">
      <img
        src={project.imageUrl}
        alt={`${project.title} engineering showcase`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}

export function ProjectsSection({
  projects,
  activeCategory,
  loading,
  onCategoryChange,
  onSelectProject,
}: ProjectsSectionProps) {
  return (
    <section id="projects" className="border-b border-[#E4E4E7] bg-[#FAFAFA] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#2563EB]">01. Selected Engineering</p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111113] sm:text-4xl"
            >
              Production systems &amp; case studies
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by engineering category"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-1"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(category)}
                  className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-[#111113] shadow-xs'
                      : 'text-[#52525B] hover:text-[#111113]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-96 animate-pulse rounded-2xl border border-[#E4E4E7] bg-white"
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#E4E4E7] bg-white p-10 text-center">
            <p className="font-display text-lg font-semibold text-[#111113]">
              No projects found in {activeCategory}
            </p>
            <p className="mt-2 text-sm text-[#52525B]">
              Select another category or add a new project from the Portfolio Admin workspace.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => {
              const isLead = index === 0 && projects.length >= 4 && activeCategory === 'All';
              return (
                <article
                  key={project.id}
                  className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white transition-colors duration-150 hover:border-[#A1A1AA] ${
                    isLead ? 'md:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="flex h-full w-full flex-col text-left cursor-pointer"
                  >
                    <ProjectCardMedia project={project} />

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        {/* Zero-pill clean unboxed metadata */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
                          <span className="font-medium text-[#111113]">{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{project.year}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{project.technologies.slice(0, 3).join(' / ')}</span>
                        </div>

                        <h3 className="mt-2.5 font-display text-xl font-bold tracking-tight text-[#111113] group-hover:text-[#2563EB] transition-colors">
                          {project.title}
                        </h3>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
                          {project.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#E4E4E7] pt-4">
                        <span className="truncate font-mono text-xs text-[#3F3F46] tabular-nums">
                          {project.impactMetric}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111113] group-hover:text-[#2563EB] whitespace-nowrap shrink-0">
                          Read Case Study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { isSafeHttpUrl } from '../services/api';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#52525B]">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span>{project.technologies.join(' · ')}</span>
            </div>
            <h2
              id="project-modal-title"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111113] sm:text-3xl"
            >
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] transition-colors hover:border-[#111113] hover:text-[#111113] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {project.imageUrl && (
          <div className="mt-6 overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]">
            <img
              src={project.imageUrl}
              alt={`${project.title} architecture visual`}
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-6 space-y-6">
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-[#52525B]">Executive Summary</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#111113] sm:text-base">
              {project.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-[#E4E4E7] pt-6 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[#52525B]">
                Engineering Challenge
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">
                {project.problemStatement}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[#52525B]">
                System Architecture
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">
                {project.architectureNotes}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:p-5">
            <h3 className="text-xs font-semibold tracking-wide text-[#52525B]">
              Measured Production Outcome
            </h3>
            <p className="mt-1.5 font-mono text-sm font-medium text-[#111113] tabular-nums">
              {project.impactMetric}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-5">
            <div className="flex flex-wrap items-center gap-4">
              {isSafeHttpUrl(project.liveUrl) && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  Live Deployment <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {isSafeHttpUrl(project.repoUrl) && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-semibold text-[#111113] transition-colors hover:border-[#111113] whitespace-nowrap shrink-0"
                >
                  Source Repository <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded-lg px-4 py-2 text-xs font-semibold text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111113] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

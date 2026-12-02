import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ProfileData } from '../types/portfolio';
import { isSafeHttpUrl } from '../services/api';

interface HeroSectionProps {
  profile: ProfileData;
  onExploreProjects: () => void;
  onContactClick: () => void;
}

export function HeroSection({ profile, onExploreProjects, onContactClick }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="top" className="border-b border-[#E4E4E7] bg-[#FAFAFA]">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-16">
        {/* Split-Screen Hero */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Typographic Hierarchy */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#52525B] sm:text-sm">
                <span>{profile.roleTitle}</span>
                <span className="mx-2 text-[#A1A1AA]" aria-hidden="true">
                  ·
                </span>
                <span>{profile.location}</span>
                <span className="mx-2 text-[#A1A1AA]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#2563EB]">{profile.availability}</span>
              </p>

              <h1
                style={{ textWrap: 'balance' }}
                className="mt-5 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#111113]"
              >
                {profile.headline}
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#3F3F46] sm:text-lg">
                {profile.bio}
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#52525B] sm:text-base">
                {profile.extendedBio}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreProjects}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap shrink-0"
              >
                Explore Case Studies
              </button>
              <button
                type="button"
                onClick={onContactClick}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#D4D4D8] bg-white px-5 py-2.5 text-sm font-semibold text-[#111113] transition-colors duration-150 hover:border-[#111113] cursor-pointer whitespace-nowrap shrink-0"
              >
                Send an Inquiry
              </button>

              <div className="flex items-center gap-5 pl-1 text-sm font-medium text-[#52525B]">
                {isSafeHttpUrl(profile.githubUrl) && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#111113] transition-colors whitespace-nowrap shrink-0"
                  >
                    GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {isSafeHttpUrl(profile.linkedinUrl) && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#111113] transition-colors whitespace-nowrap shrink-0"
                  >
                    LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Matching Height Editorial Portrait */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] lg:min-h-[380px]">
              {!imageError && profile.heroImageUrl ? (
                <img
                  src={profile.heroImageUrl}
                  alt={`${profile.fullName} working at a minimalist engineering studio desk`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col justify-end bg-gradient-to-br from-[#F4F4F5] via-[#E4E4E7] to-[#D4D4D8] p-6">
                  <span className="font-display text-2xl font-bold text-[#111113]">
                    {profile.fullName}
                  </span>
                  <span className="mt-1 text-sm text-[#52525B]">{profile.roleTitle}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width Quantitative Proof Strip */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[#E4E4E7] pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {profile.metrics.map((metric) => (
            <div key={metric.label} className="flex flex-col">
              <span className="font-mono text-2xl font-medium tracking-tight text-[#111113] tabular-nums sm:text-3xl">
                {metric.value}
              </span>
              <span className="mt-1.5 text-sm font-semibold text-[#111113]">{metric.label}</span>
              <span className="mt-1 text-xs leading-relaxed text-[#52525B]">{metric.context}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

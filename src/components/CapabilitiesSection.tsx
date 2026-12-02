import type { ExperienceItem, SkillGroup, SkillItem } from '../types/portfolio';

interface CapabilitiesSectionProps {
  skills: SkillItem[];
  experience: ExperienceItem[];
}

const SKILL_GROUPS: SkillGroup[] = [
  'Backend & APIs',
  'Databases & Storage',
  'Frontend & UI',
  'Cloud & DevOps',
];

export function CapabilitiesSection({ skills, experience }: CapabilitiesSectionProps) {
  return (
    <>
      {/* Technical Capabilities & Stack */}
      <section id="capabilities" className="border-b border-[#E4E4E7] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
              02. Technical Capabilities
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111113] sm:text-4xl"
            >
              Full-stack engineering discipline across layers
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base">
              Dynamically managed from the portfolio database—spanning API design, MongoDB data
              modeling, responsive frontend interfaces, and production infrastructure.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
            {SKILL_GROUPS.map((group) => {
              const items = skills.filter((s) => s.group === group);
              return (
                <div key={group} className="border-t border-[#E4E4E7] pt-6">
                  <h3 className="font-display text-lg font-bold text-[#111113]">{group}</h3>
                  <ul className="mt-5 space-y-5">
                    {items.map((skill) => (
                      <li key={skill.id} className="flex flex-col">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-sm font-semibold text-[#111113]">{skill.name}</span>
                          <span className="font-mono text-xs text-[#52525B] tabular-nums whitespace-nowrap shrink-0">
                            {skill.proficiency} · {skill.yearsExperience} yrs
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#52525B] sm:text-sm">
                          {skill.summary}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Experience Track Record */}
      <section id="experience" className="border-b border-[#E4E4E7] bg-[#FAFAFA] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
              03. Experience &amp; Leadership
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111113] sm:text-4xl"
            >
              Track record in production environments
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[#E4E4E7] border-t border-b border-[#E4E4E7]">
            {experience.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:gap-8"
              >
                <div className="lg:col-span-4">
                  <p className="font-mono text-xs font-medium text-[#52525B] tabular-nums">
                    {item.period}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#111113]">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm text-[#52525B]">
                    {item.company} · {item.location}
                  </p>
                </div>

                <ul className="space-y-2.5 lg:col-span-8">
                  {item.highlights.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#3F3F46]"
                    >
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#2563EB]" aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

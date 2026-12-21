import { useMemo, useState } from 'react';
import { SKILLS, type SkillItem } from '../data/freelancerData';
import { DEFAULT_SECTION_COPY, type SectionHeadingCopy } from '../utils/storage';

type SkillFilter = 'All' | SkillItem['category'];

const SKILL_CATEGORIES: SkillFilter[] = [
  'All',
  'Frontend',
  'Backend',
  'AI, RAG & MCP',
  'Mobile',
];

interface SkillsSectionProps {
  skills?: SkillItem[];
  headingCopy?: SectionHeadingCopy;
  onSelectSkillForWork: (skillName: string) => void;
}

export function SkillsSection({
  skills = SKILLS,
  headingCopy = DEFAULT_SECTION_COPY.skills,
  onSelectSkillForWork,
}: SkillsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<SkillFilter>('All');

  const visibleSkills = useMemo(() => {
    if (activeCategory === 'All') return skills;
    return skills.filter((skill) => skill.category === activeCategory);
  }, [activeCategory, skills]);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-20 lg:py-28 border-t border-slate-200/80 dark:border-slate-800 bg-[#FFFDF9] dark:bg-[#0B1120]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400 mb-2">
              {headingCopy.kicker}
            </p>
            <h2
              id="skills-heading"
              className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              {headingCopy.title}
            </h2>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto max-w-full w-fit"
            role="group"
            aria-label="Filter skills by layer"
          >
            {SKILL_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === category
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleSkills.map((skill) => (
            <button
              key={skill.name}
              type="button"
              onClick={() => onSelectSkillForWork(skill.name)}
              className="group text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {skill.category}
                  </span>
                  <span
                    className="h-1.5 w-8 rounded-full shrink-0"
                    style={{ backgroundColor: skill.accentHex }}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-blue-400 transition-colors mb-1.5">
                  {skill.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {skill.focus}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

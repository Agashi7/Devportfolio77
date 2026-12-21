import { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { CaseStudy } from '../data/freelancerData';
import { ResilientImage } from './ResilientImage';

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onBuildSimilar: (study: CaseStudy) => void;
}

export function CaseStudyModal({
  study,
  onClose,
  onBuildSimilar,
}: CaseStudyModalProps) {
  useEffect(() => {
    if (!study) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [study, onClose]);

  if (!study) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#111A2E] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              {study.category} · {study.client} · {study.year} · {study.duration}
            </p>
            <h3
              id="case-study-title"
              className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              {study.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media */}
        {study.image && (
          <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-900 overflow-hidden border-b border-slate-200/80 dark:border-slate-800">
            <ResilientImage
              src={study.image}
              alt={study.imageAlt ?? study.title}
              fallbackTitle={study.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Body */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="p-4 bg-slate-50 dark:bg-slate-900/70 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Verified Production Outcome
            </span>
            <span className="font-mono text-sm font-medium text-[#0F6CBD] dark:text-blue-400 tabular-nums">
              {study.headlineMetric}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                01. The Challenge
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {study.challenge}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                02. Engineering Solution
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {study.solution}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                03. Business Result
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {study.outcome}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-200">Stack: </span>
              {study.stack.join(' · ')}
            </div>
            <button
              type="button"
              onClick={() => onBuildSimilar(study)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F6CBD] hover:bg-[#0B5699] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Build Something Similar
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { EngagementModel, Testimonial } from '../../data/freelancerData';
import type { ProcessStep, WebsiteCmsState } from '../../utils/storage';
import {
  FieldLabel,
  INPUT_CLS,
  MONO_INPUT_CLS,
  PRIMARY_BTN_CLS,
} from './AdminShared';

interface TestimonialsProcessEditorProps {
  testimonials: Testimonial[];
  processSteps: ProcessStep[];
  engagementModels: EngagementModel[];
  onSave: (patch: Partial<WebsiteCmsState>, toastMessage: string) => void;
}

export function TestimonialsProcessEditor({
  testimonials,
  processSteps,
  engagementModels,
  onSave,
}: TestimonialsProcessEditorProps) {
  const [tDraft, setTDraft] = useState<Testimonial[]>(testimonials);
  const [pDraft, setPDraft] = useState<ProcessStep[]>(processSteps);
  const [eDraft, setEDraft] = useState<EngagementModel[]>(engagementModels);
  const [subTab, setSubTab] = useState<'testimonials' | 'process' | 'models'>('testimonials');

  useEffect(() => {
    setTDraft(testimonials);
    setPDraft(processSteps);
    setEDraft(engagementModels);
  }, [testimonials, processSteps, engagementModels]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    onSave(
      {
        testimonials: tDraft,
        processSteps: pDraft,
        engagementModels: eDraft,
      },
      'Testimonials, process & engagement plans updated',
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Testimonials, Process &amp; Pricing Plans
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Edit client quotes, weekly sprint steps, and the 3 engagement pricing cards on your portfolio.
          </p>
        </div>
        <button type="submit" className={PRIMARY_BTN_CLS}>
          Save Changes
        </button>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg w-fit overflow-x-auto max-w-full">
        {(
          [
            ['testimonials', 'Testimonials'],
            ['process', 'Process Steps'],
            ['models', 'Engagement Plans'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === id
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'testimonials' && (
        <div className="space-y-4">
          {tDraft.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Testimonial #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setTDraft(tDraft.filter((_, i) => i !== idx))}
                  className="text-xs text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div>
                <FieldLabel>Client Quote</FieldLabel>
                <textarea
                  rows={2}
                  value={item.quote}
                  onChange={(e) => {
                    const next = [...tDraft];
                    next[idx] = { ...item, quote: e.target.value };
                    setTDraft(next);
                  }}
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <FieldLabel>Author Name</FieldLabel>
                  <input
                    type="text"
                    value={item.author}
                    onChange={(e) => {
                      const next = [...tDraft];
                      next[idx] = { ...item, author: e.target.value };
                      setTDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Role</FieldLabel>
                  <input
                    type="text"
                    value={item.role}
                    onChange={(e) => {
                      const next = [...tDraft];
                      next[idx] = { ...item, role: e.target.value };
                      setTDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Company</FieldLabel>
                  <input
                    type="text"
                    value={item.company}
                    onChange={(e) => {
                      const next = [...tDraft];
                      next[idx] = { ...item, company: e.target.value };
                      setTDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Location</FieldLabel>
                  <input
                    type="text"
                    value={item.location}
                    onChange={(e) => {
                      const next = [...tDraft];
                      next[idx] = { ...item, location: e.target.value };
                      setTDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Outcome Metric</FieldLabel>
                  <input
                    type="text"
                    value={item.outcomeMetric}
                    onChange={(e) => {
                      const next = [...tDraft];
                      next[idx] = { ...item, outcomeMetric: e.target.value };
                      setTDraft(next);
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setTDraft([
                ...tDraft,
                {
                  id: `t_${Date.now()}`,
                  quote: 'Great experience working directly from scope to launch.',
                  author: 'Client Name',
                  role: 'Founder',
                  company: 'Company Name',
                  location: 'India',
                  outcomeMetric: 'Delivered on time',
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Testimonial
          </button>
        </div>
      )}

      {subTab === 'process' && (
        <div className="space-y-4">
          {pDraft.map((item, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-2">
                  <FieldLabel>Step #</FieldLabel>
                  <input
                    type="text"
                    value={item.step}
                    onChange={(e) => {
                      const next = [...pDraft];
                      next[idx] = { ...item, step: e.target.value };
                      setPDraft(next);
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <div className="sm:col-span-5">
                  <FieldLabel>Step Title</FieldLabel>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...pDraft];
                      next[idx] = { ...item, title: e.target.value };
                      setPDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div className="sm:col-span-4">
                  <FieldLabel>Duration Label</FieldLabel>
                  <input
                    type="text"
                    value={item.duration}
                    onChange={(e) => {
                      const next = [...pDraft];
                      next[idx] = { ...item, duration: e.target.value };
                      setPDraft(next);
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setPDraft(pDraft.filter((_, i) => i !== idx))}
                  aria-label="Remove process step"
                  className="sm:col-span-1 justify-self-end p-2 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => {
                    const next = [...pDraft];
                    next[idx] = { ...item, description: e.target.value };
                    setPDraft(next);
                  }}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setPDraft([
                ...pDraft,
                {
                  step: String(pDraft.length + 1).padStart(2, '0'),
                  title: 'New Step',
                  duration: 'Week 1',
                  description: 'Describe what happens in this phase.',
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Step
          </button>
        </div>
      )}

      {subTab === 'models' && (
        <div className="space-y-4">
          {eDraft.map((model, idx) => (
            <div
              key={model.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {model.name} {idx === 0 ? '(Highlighted Dark Card)' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setEDraft(eDraft.filter((_, i) => i !== idx))}
                  className="text-xs text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <FieldLabel>Plan Name</FieldLabel>
                  <input
                    type="text"
                    value={model.name}
                    onChange={(e) => {
                      const next = [...eDraft];
                      next[idx] = { ...model, name: e.target.value };
                      setEDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Cadence</FieldLabel>
                  <input
                    type="text"
                    value={model.cadence}
                    onChange={(e) => {
                      const next = [...eDraft];
                      next[idx] = { ...model, cadence: e.target.value };
                      setEDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Price USD Text</FieldLabel>
                  <input
                    type="text"
                    value={model.priceUsd}
                    onChange={(e) => {
                      const next = [...eDraft];
                      next[idx] = { ...model, priceUsd: e.target.value };
                      setEDraft(next);
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Price INR Text</FieldLabel>
                  <input
                    type="text"
                    value={model.priceInr}
                    onChange={(e) => {
                      const next = [...eDraft];
                      next[idx] = { ...model, priceInr: e.target.value };
                      setEDraft(next);
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <FieldLabel>Best For Description</FieldLabel>
                  <input
                    type="text"
                    value={model.bestFor}
                    onChange={(e) => {
                      const next = [...eDraft];
                      next[idx] = { ...model, bestFor: e.target.value };
                      setEDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>CTA Button Label</FieldLabel>
                  <input
                    type="text"
                    value={model.ctaLabel}
                    onChange={(e) => {
                      const next = [...eDraft];
                      next[idx] = { ...model, ctaLabel: e.target.value };
                      setEDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Included Points (one per line)</FieldLabel>
                <textarea
                  rows={3}
                  value={model.points.join('\n')}
                  onChange={(e) => {
                    const next = [...eDraft];
                    next[idx] = {
                      ...model,
                      points: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                    };
                    setEDraft(next);
                  }}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setEDraft([
                ...eDraft,
                {
                  id: `plan_${Date.now()}`,
                  name: 'Custom Advisory',
                  cadence: 'Weekly or Monthly',
                  priceUsd: 'From $900',
                  priceInr: 'From ₹70,000',
                  bestFor: 'Teams needing architecture guidance and code reviews.',
                  points: ['Direct calls & technical roadmap'],
                  ctaLabel: 'Book Advisory',
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Engagement Plan
          </button>
        </div>
      )}
    </form>
  );
}
